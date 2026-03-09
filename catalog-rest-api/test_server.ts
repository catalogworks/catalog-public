const url = "http://localhost:8081/api/v2/uploadCRAudio";
const filePath = process.argv[2]; // Assuming file path is the second argument
const jwt = process.argv[3];
const numRequests = 10;
const interval = 1000 / numRequests; // milliseconds between requests

async function uploadAudio(formData: FormData) {
  try {
    const response = await fetch(url, {
      method: "POST",
      body: formData,
      headers: {
        authorization: `Bearer ${jwt}`,
      },
    });

    if (!response.ok) {
      console.error(`Error uploading audio: ${await response.text()}`);
    } else {
      console.log("success", await response.json());
    }
  } catch (e) {
    console.log(e);
  }
}

async function run() {
  const formData = new FormData();
  formData.append("audioFile", Bun.file(filePath), "audioFile.wav");
  for (let i = 0; i < numRequests; i++) {
    const uuid = Bun.password.hashSync(`hello ${Math.random()}`); // Replace with your UUID generation
    formData.set("uuid", uuid);
    await uploadAudio(formData);
    await new Promise((resolve) => setTimeout(resolve, interval));
  }
}

if (filePath) {
  run().catch((error) => console.error(error));
} else {
  console.error("Please provide the file path as the second argument.");
}
