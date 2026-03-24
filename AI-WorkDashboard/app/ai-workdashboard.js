/*
---------------------------------------------------------
AI WorkDashboard
Application Entry Point
---------------------------------------------------------
Location:
MYPYTHONLEARN/AI-Workbench/AI-WorkDashboard/app/ai-workdashboard.js
---------------------------------------------------------
*/

import Router from "./core/router.js"
import Utils from "./core/utils.js"


document.addEventListener("DOMContentLoaded", async () =>
{
    try
    {
        Utils.log("AI WorkDashboard starting...")

        await Router.initialize()

        Utils.log("Dashboard initialized successfully")
    }
    catch(error)
    {
        Utils.error("Application failed to start")

        console.error(error)
    }
})