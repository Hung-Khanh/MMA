import express from "express";
import {
  createConversation,
  getConversations,
  getMessages,
  markAsSeen,
  deleteConversation,
  updateGroupInfo,
  uploadGroupAvatar,
  leaveGroup,
  addMembers,
} from "../controllers/conversationController.js";
import { checkFriendship } from "../middlewares/friendMiddleware.js";

import { upload } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.post("/", checkFriendship, createConversation);
router.get("/", getConversations);
router.get("/:conversationId/messages", getMessages);
router.patch("/:conversationId/seen", markAsSeen);
router.delete("/:conversationId", deleteConversation);
router.put("/:conversationId/group", updateGroupInfo);
router.put("/:conversationId/group/avatar", upload.single("file"), uploadGroupAvatar);
router.post("/:conversationId/leave", leaveGroup);
router.post("/:conversationId/members", addMembers);

export default router;
