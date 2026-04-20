import {
  waitForEvenAppBridge,
  TextContainerProperty,
  CreateStartUpPageContainer,
  ImageContainerProperty,
  ImageRawDataUpdate,
} from '@evenrealities/even_hub_sdk'

// Helper function to format the time nicely
function getCurrentTimeString() {
  const now = new Date();
  return now.toLocaleTimeString('en-US', { hour12: false }); // e.g., "14:10:20"
}

async function startApp() {
  console.log("Waiting for bridge...");
  // 1. Initialize the SDK
  const bridge = await waitForEvenAppBridge();
  console.log("Bridge ready!");

  // 2. Create the layout
  const textContainer = new TextContainerProperty({
    xPosition: 0,
    yPosition: 0,
    width: 576 / 2,
    height: 288 / 2,
    borderWidth: 0,
    borderColor: 5,
    paddingLength: 4,
    containerID: 1,
    containerName: 'main',
    content: 'Hello Music Score!',
    isEventCapture: 1,
  });

  const timeContainer = new TextContainerProperty({
    xPosition: 576 / 2,
    yPosition: 0,
    width: 576 / 2,
    height: 288 / 2,
    borderWidth: 0,
    borderColor: 5,
    paddingLength: 4,
    containerID: 2,
    containerName: 'time_display',
    content: getCurrentTimeString(),
    isEventCapture: 0,
  })

  const imageContainer_LEFT = new ImageContainerProperty({
    xPosition: 0,
    yPosition: 144,
    width: 200,
    height: 100,
    containerID: 3,
    containerName: 'image_LEFT'
  })

  const imageContainer_RIGHT = new ImageContainerProperty({
    xPosition: 200,
    yPosition: 144,
    width: 200,
    height: 100,
    containerID: 4,
    containerName: 'image_RIGHT'
  })

  const pageContainer = new CreateStartUpPageContainer({
    containerTotalNum: 4,
    textObject: [textContainer, timeContainer],
    imageObject: [imageContainer_LEFT, imageContainer_RIGHT]
  })

  // 3. Send the initial layout to the display
  const initialResult = await bridge.createStartUpPageContainer(pageContainer);

  if (initialResult === 0) {
    console.log("Success! Text sent to display.");
  } else {
    console.error("Failed with error code:", initialResult);
  }

  //LEFT
  try {
    // Fetch the raw file from the Vite public folder
    const response = await fetch('/snippet_left.png'); // <-- Ensure this filename matches!
    const arrayBuffer = await response.arrayBuffer();
    const pngBytes = new Uint8Array(arrayBuffer); // Convert to binary array

    // Push the binary data to the placeholder container
    await bridge.updateImageRawData(
      new ImageRawDataUpdate({
        containerID: 3,
        containerName: 'image_LEFT',
        imageData: pngBytes
      })
    );
    console.log("Image sent successfully!");
  } catch (error) {
    console.error("Failed to load or send image:", error);
  }

  try {
    // Fetch the raw file from the Vite public folder
    const response = await fetch('/snippet_right.png'); // <-- Ensure this filename matches!
    const arrayBuffer = await response.arrayBuffer();
    const pngBytes = new Uint8Array(arrayBuffer); // Convert to binary array

    // Push the binary data to the placeholder container
    await bridge.updateImageRawData(
      new ImageRawDataUpdate({
        containerID: 4,
        containerName: 'image_RIGHT',
        imageData: pngBytes
      })
    );
    console.log("Image sent successfully!");
  } catch (error) {
    console.error("Failed to load or send image:", error);
  }

  // Define the safe, self-pacing loop
  async function startClockLoop() {
    try {
      const updateData = new TextContainerProperty({
        containerID: timeContainer.containerID,
        containerName: timeContainer.containerName,
        content: getCurrentTimeString(),
        xPosition: timeContainer.xPosition,
        yPosition: timeContainer.yPosition,
        width: timeContainer.width,
        height: timeContainer.height,
      });

      // The 'await' forces the code to pause here until the glasses 
      // send back a receipt confirming the text was successfully rendered.
      await bridge.textContainerUpgrade(updateData);

    } catch (error) {
      console.error("Error updating time container:", error);
    } finally {
      // Only start the 1-second countdown AFTER the previous transfer completely finishes
      setTimeout(startClockLoop, 5000);
    }
  }

  // Kick off the loop
  startClockLoop();

}

// Run the function
startApp();