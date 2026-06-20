import mongoose from "mongoose"

const sessionSchema = new mongoose.Schema({
//   relation entre les UEs et les sessions
//   Liaison avec userId => permet de trouver l UE 
    userId: {
    type: mongoose.Schema.Types.ObjectId,
    // session va etre liée au modl user
    ref: "User",
    required: true
  },
// date de creation 
  createdAt: {
    type: Date,
    default: Date.now
  },
//    date d expiration 
  expiresAt: {
    type: Date,
    required: true,
    index: { expireAfterSeconds: 0 }
  }
})

// exporter le modele
export const Session = mongoose.models?.Session || mongoose.model("Session", sessionSchema)