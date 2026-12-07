import streamDeck from "@elgato/streamdeck";

import { PostToPublora } from "./actions/post";

// "info" keeps request bodies and the API key out of the logs.
streamDeck.logger.setLevel("info");

streamDeck.actions.registerAction(new PostToPublora());

streamDeck.connect();
