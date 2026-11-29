import app from "./app.js";
import { ENV } from "./infrastructure/config/env.js";



app.listen(ENV.PORT,()=>{
    console.log("notification service is running on the port ", ENV.PORT)
})