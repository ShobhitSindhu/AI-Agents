/*
---------------------------------------------------------
AI WorkDashboard
Utility Helpers
---------------------------------------------------------
Location:
MYPYTHONLEARN/AI-Workbench/AI-WorkDashboard/app/core/utils.js
---------------------------------------------------------
*/

const Utils = {

    /*
    -----------------------------------------------------
    SAFE QUERY SELECTOR
    -----------------------------------------------------
    */

    qs(selector)
    {
        const el = document.querySelector(selector)

        if(!el)
        {
            console.warn(`Element not found: ${selector}`)
        }

        return el
    },


    /*
    -----------------------------------------------------
    SAFE QUERY SELECTOR ALL
    -----------------------------------------------------
    */

    qsAll(selector)
    {
        return document.querySelectorAll(selector)
    },


    /*
    -----------------------------------------------------
    CREATE ELEMENT
    -----------------------------------------------------
    */

    createElement(tag, className = "", text = "")
    {
        const el = document.createElement(tag)

        if(className)
        {
            el.className = className
        }

        if(text)
        {
            el.textContent = text
        }

        return el
    },


    /*
    -----------------------------------------------------
    SAFE TEXT
    -----------------------------------------------------
    */

    safeText(value)
    {
        if(value === null || value === undefined)
        {
            return ""
        }

        return value
    },


    /*
    -----------------------------------------------------
    FIND STAGE INFO
    -----------------------------------------------------
    */

    findStage(pipelineConfig, stageId)
    {
        return pipelineConfig.stages
            .find(stage => stage.id === stageId)
    },


    /*
    -----------------------------------------------------
    LOG INFO
    -----------------------------------------------------
    */

    log(message)
    {
        console.log(`[AI WorkDashboard] ${message}`)
    },


    /*
    -----------------------------------------------------
    LOG ERROR
    -----------------------------------------------------
    */

    error(message)
    {
        console.error(`[AI WorkDashboard ERROR] ${message}`)
    }

}

export default Utils