import {App} from "@slack/bolt"
import {config} from "dotenv"
import {getDatabase, onChildAdded, push, ref,} from "firebase/database";
import { initializeApp, type FirebaseOptions } from "firebase/app";

config();

const firebaseConfig = {
    apiKey: "AIzaSyBdVJ8UwPRmJDAxBJpuXMaT1WkNW1hAyfs",
    authDomain: "my-tree-5dfe9.firebaseapp.com",
    databaseURL: "https://my-tree-5dfe9-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "my-tree-5dfe9",
    storageBucket: "my-tree-5dfe9.firebasestorage.app",
    messagingSenderId: "1048871527105",
    appId: "1:1048871527105:web:f086893493f18d0f84aa40"
};


const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);
const notebook = ref(db, "gifts");

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!
});

const treeCoordinates = {minx: 25, maxx: 70, miny:25 , maxy:83 }

const addNote = async (picture: number, message: string, name: string) => {

    await push(notebook, {
        name,
        message,
        picture: `./art/present${picture}.png`,
        x: Math.floor(Math.random() * (treeCoordinates.maxx - treeCoordinates.minx + 1)) + treeCoordinates.minx,
        y: Math.floor(Math.random() * (treeCoordinates.maxy - treeCoordinates.miny + 1)) + treeCoordinates.miny
    })
}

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

        addNote(3, note, userId)
        await say?.("Note saved.")
    })

    await app.start(3000)
    console.log("The bot is now running. ")
})();