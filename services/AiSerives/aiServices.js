const asyncHandler = require("express-async-handler");
const axios = require("axios");

const multer = require("multer");
const FormData = require("form-data");
const { v4: uuidv4 } = require("uuid");

const ApiError = require("../../utils/apiError");
const Question = require("../../models/Ai/questionModel1");
const QuestionDegree = require("../../models/Ai/questionDegreeModel1 ");
const Answer = require("../../models/Ai/answerModel");
const AnswerDegree = require("../../models/Ai/answerDegreeModel");
const Prediction = require("../../models/Ai/predictionModel");
const chatSession = require("../../models/Ai/chatSessionModel");
const Child = require("../../models/childModel");

const multerStorage = multer.memoryStorage();

const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("audio")) {
    cb(null, true);
  } else {
    cb(new ApiError("Only Audio Files Are Allowed", 400), false);
  }
};
const upload = multer({ storage: multerStorage, fileFilter: multerFilter });

exports.uploadAudio = upload.single("audio");
//*------------------------------------------------------------------------

const FASTAPI_URL = process.env.FASTAPI_URL;

const getQuestionFromAPI = async (index, type) => {
  const url =
    type === "screening"
      ? `${process.env.FASTAPI_URL}/get_question/${index}`
      : `${process.env.FASTAPI_URL}/get_degree_question/${index}`;

  const { data } = await axios.get(url);
  return {
    question: data.question_text,
    index: data.index,
  };
};

//---------------------------------------------
//* Get Qustion
exports.getQustion = asyncHandler(async (req, res, next) => {
  const index = parseInt(req.params.index);
  let q = await Question.findOne({ type: "screening", index });

  if (!q || !q.text) {
    const { question } = await getQuestionFromAPI(index, "screening");
    q = new Question({ type: "screening", index, text: question });
    await q.save();
  }

  res.json({
    done: false,
    question_index: q.index,
    question_text: q.text,
  });
});

//---------------------------------------------
// * Check Relevance
exports.checkRelevance = asyncHandler(async (req, res, next) => {
  let { index, answer } = req.body;

  if (!answer && req.file) {
    const form = new FormData();
    form.append("audio", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const { data } = await axios.post(`${FASTAPI_URL}/transcribe_audio`, form, {
      headers: {
        ...form.getHeaders(),
      },
    });

    if (!data) {
      return next(new ApiError("Failed to transcribe audio", 500));
    }
    answer = data.transcribed_text;
  }

  //2- لو مفيش اجابة نصية ولا صوتية
  if (!answer) {
    return next(new ApiError("Answer text or audio must be provided", 400));
  }

  const question = await Question.findOne({
    type: "screening",
    index,
  });

  if (!question) {
    return next(new ApiError(`Question not found`, 404));
  }

  const existingAnswer = await Answer.findOne({
    parentId: req.parent._id,
    questionIndex: index,
  });

  if (existingAnswer) {
    return next(
      new ApiError(
        "An answer has already been submitted for this question.",
        400
      )
    );
  }

  const resp = await axios.post(`${FASTAPI_URL}/check_relevance`, {
    question: question.text,
    answer,
  });

  if (!resp.data.relevance) {
    return next(new ApiError(`The answer should relevance`, 404));
  }

  req.checkData = resp.data;

  // res.status(200).json(resp.data);

  next();
});

//---------------------------------------------

exports.processAnswer = asyncHandler(async (req, res, next) => {
  let { index, answer } = req.body;

  const processData = await axios.post(`${FASTAPI_URL}/process_answer`, {
    index,
    answer,
  });

  const mappedResponse = processData.data.processed_value;

  const answerDoc = new Answer({
    parentId: req.parent._id,
    questionIndex: index,
    answerText: answer,
    relevance: req.checkData.relevance,
    mappedResponse: mappedResponse,
    type: "screening",
  });

  await answerDoc.save();

  const totalQuestions = await Question.countDocuments({ type: "screening" });
  const answeredQuestions = await Answer.countDocuments({
    parentId: req.parent._id,
  });

  let answersData = [];

  if (totalQuestions === answeredQuestions) {
    const answers = await Answer.find({ parentId: req.parent._id }).select(
      "mappedResponse"
    );
    answersData = answers.map((a) => Number(a.mappedResponse));
  } else {
    res.json({
      message:
        "Waiting for all answers to be provided before final prediction.",
    });
    return;
  }

  req.answersData = answersData;
  next();

  // console.log(req.checkData.relevance);
});

exports.finalPredication = asyncHandler(async (req, res, next) => {
  const prediction = await axios.post(`${FASTAPI_URL}/final_prediction`, {
    answers: req.answersData,
  });

  const child = await Child.findOne({ parent: req.parent._id });

  child.autism_level = prediction.data.autism_prediction;

  await child.save();

  const predDoc = new Prediction({
    parentId: req.parent._id,
    type: "autism",
    inputs: req.answersData,
    output: prediction.data,
  });

  await predDoc.save();

  res.json(prediction.data);
});

//*--------------------------------------------------------------------

//* Get Qustion
exports.getQustionDegree = asyncHandler(async (req, res, next) => {
  const index = parseInt(req.params.index);
  let q = await QuestionDegree.findOne({ type: "degree", index });

  if (!q || !q.text) {
    const { question } = await getQuestionFromAPI(index, "degree");
    q = new QuestionDegree({ type: "degree", index, text: question });
    await q.save();
  }

  res.json({
    done: false,
    question_index: q.index,
    question_text: q.text,
  });
});

//*--------------------------------------------------------------------

// * Check Relevance
exports.checkRelevanceDegree = asyncHandler(async (req, res, next) => {
  let { index, answer } = req.body;

  if (!answer && req.file) {
    const form = new FormData();
    form.append("audio", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const { data } = await axios.post(`${FASTAPI_URL}/transcribe_audio`, form, {
      headers: {
        ...form.getHeaders(),
      },
    });

    if (!data) {
      return next(new ApiError("Failed to transcribe audio", 500));
    }
    answer = data.transcribed_text;
  }

  //2-
  if (!answer) {
    return next(new ApiError("Answer text or audio must be provided", 400));
  }

  const question = await QuestionDegree.findOne({
    type: "degree",
    index,
  });

  if (!question) {
    return next(new ApiError(`Question not found`, 404));
  }

  const existingAnswer = await AnswerDegree.findOne({
    parentId: req.parent._id,
    questionIndex: index,
  });

  if (existingAnswer) {
    return next(
      new ApiError(
        "An answer has already been submitted for this question.",
        400
      )
    );
  }

  const resp = await axios.post(`${FASTAPI_URL}/check_relevance_degree`, {
    question: question.text,
    answer,
  });

  if (!resp.data.relevance) {
    return next(new ApiError(`The answer should relevance`, 404));
  }
  req.checkData = resp.data;
  req.index = index;
  req.answer = answer;
  next();
});

//*--------------------------------------------------------------------

exports.processAnswerDegree = asyncHandler(async (req, res, next) => {
  // let { index, answer } = req.body;

  let index = req.index;
  let answer = req.answer;

  const processData = await axios.post(`${FASTAPI_URL}/process_degree_answer`, {
    question_index: index,
    answer,
  });

  const mappedResponse = processData.data.mapped_value;

  const answerDoc = new AnswerDegree({
    parentId: req.parent._id,
    questionIndex: index,
    answerText: answer,
    relevance: req.checkData.relevance,
    mappedResponse: mappedResponse,
    type: "degree",
  });

  await answerDoc.save();

  const totalQuestions = await QuestionDegree.countDocuments({
    type: "degree",
  });
  const answeredQuestions = await AnswerDegree.countDocuments({
    parentId: req.parent._id,
  });

  let answersData = [];

  if (totalQuestions === answeredQuestions) {
    const answers = await AnswerDegree.find({
      parentId: req.parent._id,
    }).select("mappedResponse");
    answersData = answers.map((a) => a.mappedResponse);
  } else {
    res.json({
      message:
        "Waiting for all answers to be provided before final prediction.",
    });
    return;
  }

  req.answersData = answersData;
  next();
});

exports.finalPredicationDegree = asyncHandler(async (req, res, next) => {
  const resp = await axios.post(`${FASTAPI_URL}/final_degree_prediction`, {
    mapped_responses: req.answersData,
  });

  const child = await Child.findOne({ parent: req.parent._id });

  child.degree_level = resp.data.degree_prediction;

  await child.save();

  const prediction = new Prediction({
    parentId: req.parent._id,
    type: "degree",
    inputs: req.answersData,
    output: resp.data,
  });

  await prediction.save();

  res.json(resp.data);
});

//*--------------------------------------------------------------------

exports.getAudio = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new ApiError("No audio file uploaded", 400));
  }

  const form = new FormData();
  form.append("audio", req.file.buffer, {
    filename: req.file.originalname,
    contentType: req.file.mimetype,
  });

  const { data } = await axios.post(`${FASTAPI_URL}/transcribe_audio`, form, {
    headers: {
      ...form.getHeaders(),
    },
  });
  if (!data) {
    return next(
      new ApiError(`Error transcribing audio: ${error.message}`, 500)
    );
  }
  // console.log(data.transcribed_text);

  res.json({ data });
});

//*-------------------------------------------------------
//* chatbot session
// POST /chat
exports.saveChatWithAI = asyncHandler(async (req, res, next) => {
  let session_id = "";

  if (!req.parent.session_id) {
    session_id = uuidv4();
    req.parent.session_id = session_id;
    await req.parent.save();
  } else {
    session_id = req.parent.session_id;
  }

  console.log(req.parent.session_id);

  const { messages } = req.body;

  if (!messages || !messages.length) {
    return next(new ApiError("No messages provided.", 400));
  }

  messages[0].role = "user";

  const aiResponse = await axios.post(`${FASTAPI_URL}/chat`, {
    session_id,
    messages,
  });

  if (!aiResponse || !aiResponse.data) {
    return next(
      new ApiError("Error communicating with AI server or saving chat:", 500)
    );
  }

  const assistantMessage = {
    role: "assistant",
    content: aiResponse.data.response,
  };

  let session = await chatSession.findOne({ session_id });

  if (!session) {
    session = new chatSession({
      session_id,
      chat_history: [...messages, assistantMessage],
    });
  } else {
    session.chat_history.push(...messages, assistantMessage);
  }

  await session.save();

  res.status(200).json({
    session_id,
    response: assistantMessage.content,
  });
});

//*---Chat History--------------

exports.getChatHistory = async (req, res) => {
  const { session_id } = req.params;

  const aiResponse = await axios.get(
    `${FASTAPI_URL}/chat_history/${session_id}`
  );
  if (!aiResponse) {
    return next(
      new ApiError("Failed to fetch chat history from AI server", 500)
    );
  }

  res.status(200).json(aiResponse.data);
};
