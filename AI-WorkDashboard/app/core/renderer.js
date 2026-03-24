/*
---------------------------------------------------------
AI WorkDashboard
Renderer Engine
---------------------------------------------------------
Location:
MYPYTHONLEARN/AI-Workbench/AI-WorkDashboard/app/core/renderer.js
---------------------------------------------------------
*/

import AppState from "./app-state.js"
import LeftFlow from "../components/left-flow.js"
import CenterPanel from "../components/center-panel.js"
import RightPanel from "../components/right-panel.js"

const Renderer = {

    /*
    -----------------------------------------------------
    RENDER PIPELINE STAGE HIGHLIGHT
    -----------------------------------------------------
    */

    renderActiveStage()
    {
        const chips = document.querySelectorAll(".stage-chip")

        chips.forEach(chip =>
        {
            chip.classList.remove("active")

            if(chip.dataset.stage === AppState.currentStageId)
            {
                chip.classList.add("active")
            }
        })
    },



    /*
    -----------------------------------------------------
    RENDER STAGE CONTENT
    -----------------------------------------------------
    */

    renderStageContent(stageData)
    {
        CenterPanel.render(stageData)
    },



    /*
    -----------------------------------------------------
    RENDER SUBTOPICS
    -----------------------------------------------------
    */

    renderSubtopics(subtopics)
    {
        // handled inside CenterPanel now
    },



    /*
    -----------------------------------------------------
    RENDER TOPIC FLOW (LEFT PANEL)
    -----------------------------------------------------
    */

    renderTopicFlow(topicFlow)
    {
        LeftFlow.render(topicFlow)
    },



    /*
    -----------------------------------------------------
    RENDER SUPPORT PANEL
    -----------------------------------------------------
    */

    renderSupportPanel(stageData)
    {
        RightPanel.render(stageData)
    }



}

export default Renderer