import {App} from "@slack/bolt"
import {config} from "dotenv"

config();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!
});



(async () => {


    app.message(async ({message, say}) => {
        if (message.channel_type !== "im") return

        say({
            text: "Would you want to add a nice note to my christmas tree?",
            blocks: [
                {
                    type: "section",
                    text: {
                        type: "plain_text",
                        text: "Would you want to add a nice note to my christmas tree?"
                    }
                },
                {
                    type: "input",
                    block_id: "note",
                    label: {type: "plain_text", text: "Your note :)"},
                    element: { type: "plain_text_input", action_id: "note_text" },
                },
                {
                    type: "section",
                    text: {
                        type: "plain_text",
                        text: "It will be published on this site: https://coolv3.github.io/christmas-present-website/"
                    }
                },
                {
                    type: "actions",
                    elements: [
                        {
                            type: "button",
                            text: { type: "plain_text", text: "Send note" },
                            action_id: "send_note",
                            style: "primary",
                        },
                    ],
                }]
        })
    })

    app.action("send_note", async ({ ack, body, say}) => {
        await ack
        const userId = body.user.id
        const note = body.state?.values["note"]?.["note_text"]?.value?.trim()

        if (!note) {
            await say?.("Please write a note :hs: ");
            return
        }

        await say?.("Note saved.")
    })

    await app.start(3000)
    console.log("The bot is now running. ")
})();