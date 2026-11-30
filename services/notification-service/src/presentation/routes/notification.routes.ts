import { Router } from "express";
import type { INotificationController } from "../interfaces/notification.controller.interface.js";

export const createNotificationRouter = (
    controller : INotificationController
): Router =>{
   const  router = Router() 
   router.post('/internal/send-otp',controller.sendOtpEmail)
   return router
}
