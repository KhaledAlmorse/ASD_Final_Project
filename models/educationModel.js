const mongoose=require("mongoose");

const educationSchema=new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Article title is required'],
        trim: true
      },
      text: {
        type: String,
        required: [true, 'Article text is required']
      },
      image: {
        type: String,
        default: ''
      },
      creator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', 
        required: [true, 'Article creator is required']
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
});

module.exports = mongoose.model("Education", educationSchema);