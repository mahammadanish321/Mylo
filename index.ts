#!/usr/bin/env bun
 import { Command } from "commander";
 import { runWakeup } from "./tui/wakeup";

 const program = new Command();

 program
   .name("mylo")
   .description("mylo is an assistant")
   .version("0.0.1");

 program
   .command("wakeup")
   .description("show the banner and pick cli and telegram mode")
   .action(async () => {
     await runWakeup()
});

const args = process.argv.slice(2);

if (args.length === 0) {
  await runWakeup();
} else {
  await program.parseAsync(process.argv);
}