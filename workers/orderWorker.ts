import "dotenv/config";

import { Worker, Job } from "bullmq";
import { connection } from "../lib/redis";
import { delay } from "../lib/delay";

const worker = new Worker(
  "order-processing",
  async (job: Job) => {
    console.log(`\nProcessing Job: ${job.name}`);
    console.log(job.data);

    switch (job.name) {
      case "send-email":
        console.log("Sending confirmation email...");
        await delay(2000);
        break;
        
      case "generate-invoice":
        console.log("Generating invoice...");
        await delay(2000);
        break;

      case "record-analytics":
        console.log("Recording analytics...");
        await delay(2000);
        break;

      case "update-inventory":
        console.log("Updating inventory...");
        await delay(2000);
        break;
    }

    console.log(`Finished: ${job.name}`);
  },
  {
    connection,
  }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.log(`Job ${job?.id} failed`);
  console.log(err.message);
});

console.log("Worker started...");