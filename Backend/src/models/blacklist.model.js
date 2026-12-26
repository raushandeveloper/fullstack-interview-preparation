const mongoose = require('mongoose');


const blacklistSchema = new mongoose.Schema({
  token: {
    type: String,   
    required: [true, "Token is required to be added to be in blacklist"],
  }
},{
    timestamps: true
})

const tokenblacklistModel = mongoose.model('tokenblacklist', blacklistSchema);
module.exports = tokenblacklistModel;