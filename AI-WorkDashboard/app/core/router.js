/*
---------------------------------------------------------
AI WorkDashboard
Router / Controller
---------------------------------------------------------
Location:
MYPYTHONLEARN/AI-Workbench/AI-WorkDashboard/app/core/router.js
---------------------------------------------------------
*/

import AppState from "./app-state.js"
import DataLoader from "./data-loader.js"
import Renderer from "./renderer.js"

import TopPipeline from "../components/top-pipeline.js"
import Tabs from "../components/tabs.js"
import Navigation from "../components/navigation.js"

import { markStageComplete } from "./progress-tracker.js"

const Router = {

    /*
    -----------------------------------------------------
    INITIALIZE DASHBOARD
    -----------------------------------------------------
    */

    async initialize()
    {
        try
        {
            const pipelineConfig =
                await DataLoader.loadPipelineConfig()

            AppState.initialize(pipelineConfig)
            
            TopPipeline.render()

            await this.loadCurrentStage()

            this.registerEvents()
            Tabs.initialize(async () =>
            {
                await this.loadCurrentStage()
            })

            Navigation.initialize(async () =>
            {
                await this.loadCurrentStage()
            })
        }
        catch(error)
        {
            console.error("Initialization failed", error)
        }
    },



    /*
    -----------------------------------------------------
    LOAD CURRENT STAGE
    -----------------------------------------------------
    */

    async loadCurrentStage()
    {
        const stageId = AppState.currentStageId

        const stageInfo =
            AppState.pipelineConfig.stages
                .find(s => s.id === stageId)

        if (!stageInfo)
            {
                console.error(`Stage info not found for stageId: ${stageId}`)
                return
            }

        const stageFile = stageInfo.fileName

        const stageData =
            await DataLoader.loadStageData(
                AppState.domain,
                stageFile
            )
        if (!stageData)
            {
                console.error(`Stage data could not be loaded for file: ${stageFile}`)
                return
            }
        // Mark this stage as completed only after successful load

        markStageComplete(stageData.stageId)
        
        TopPipeline.render()
        
        Renderer.renderActiveStage()

        Renderer.renderStageContent(stageData)

        Renderer.renderSubtopics(stageData.subtopics)

        Renderer.renderTopicFlow(stageData.topicFlow)

        Renderer.renderSupportPanel(stageData)
    },



    /*
    -----------------------------------------------------
    REGISTER UI EVENTS
    -----------------------------------------------------
    */

    registerEvents()
    {

        /*
        STAGE CLICK
        */

        const pipelineContainer = document.getElementById("stagePipeline")

        if (pipelineContainer)
        {
            pipelineContainer.addEventListener("click", async (event) =>
            {
                const chip = event.target.closest(".stage-chip")

                if (!chip) return

                const stageId = chip.dataset.stage

                AppState.setStage(stageId)

                await this.loadCurrentStage()
            })
        }



        /*
        NEXT BUTTON
        */

        // document
        // .getElementById("btnNextStage")
        // .addEventListener("click", async () =>
        // {
        //     AppState.goToNextStage()

        //     await this.loadCurrentStage()
        // })



        /*
        PREVIOUS BUTTON
        */

        // document
        // .getElementById("btnPrevStage")
        // .addEventListener("click", async () =>
        // {
        //     AppState.goToPreviousStage()

        //     await this.loadCurrentStage()
        // })



        /*
        SUPPORT TAB CLICK
        */

        // const tabs =
        //     document.querySelectorAll(".support-tab")

        // tabs.forEach(tab =>
        // {
        //     tab.addEventListener("click", async () =>
        //     {
        //         tabs.forEach(t => t.classList.remove("active"))

        //         tab.classList.add("active")

        //         const tabName = tab.dataset.tab

        //         AppState.setTab(tabName)

        //         await this.loadCurrentStage()
        //     })
        // })

    }

}

export default Router