import { Router } from "express";
import conversationRouters from "./conversation.routes.js"
import authRoutes from "./auth.routes.js"

const router = Router()
router.use('/auth',(_req,res,next) => {
    res.set('Cache-Control','no-store')
    next()
}, authRoutes)


router.use("/conversation", conversationRouters);

export default router;