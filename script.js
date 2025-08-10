
const prompt = document.querySelector("#prompt");
const submitBtn = document.querySelector("#submit");
const chatContainer = document.querySelector(".chat-container");
const imageBtn = document.querySelector("#image");
const image = imageBtn.querySelector("img");
const imageInput = document.querySelector("#fileInput");
const micBtn = document.querySelector("#mic");


const API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyCig62Omqyv8pnGNTHrbv0DRbISNAOy2zI";

let user = {
  message: null,
  file: {
    mime_type: null,
    data: null
  }
};

function createChatBox(html, className) {
  const div = document.createElement("div");
  div.classList.add(className);
  div.innerHTML = html;
  return div;
}

async function generateResponse(aiChatBox) {
  const parts = [{ text: user.message }];
  
  if (user.file.data) {
    parts.push({
      inline_data: {
        mime_type: user.file.mime_type,
        data: user.file.data
      }
    });
  }

  const requestOptions = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts }] })
  };

  try {
    const res = await fetch(API_URL, requestOptions);
    const data = await res.json();

    const aiArea = aiChatBox.querySelector(".ai-chat-area");
    aiArea.innerHTML = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "⚠️ No response received.";
  } catch (err) {
    aiChatBox.querySelector(".ai-chat-area").textContent = "❌ Error occurred.";
  } finally {
    chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: "smooth" });
    image.src = "image.svg";
    image.classList.add("choose");
    user.file = { mime_type: null, data: null };
  }
}

function handleChatResponse(userMessage) {
  if (!userMessage.trim()) return;

  user.message = userMessage;

  const userHTML = `
    <img src="user.png" alt="User" id="userImage">
    <div class="user-chat-area">
      ${user.message}
      ${user.file.data ? `<img src="data:${user.file.mime_type};base64,${user.file.data}" class="choosing" />` : ""}
    </div>
  `;

  const userChat = createChatBox(userHTML, "user-chat-box");
  chatContainer.appendChild(userChat);
  prompt.value = "";

  chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: "smooth" });

  // ✅ Check if the user is asking the bot's name
  const lowerMessage = userMessage.toLowerCase();
  const nameQuestions = [
    "what's your name", "what is your name", "who are you", 
    "your name", "tell me your name", "may i know your name"
  ];

  const isAskingName = nameQuestions.some(q => lowerMessage.includes(q));

  if (isAskingName) {
    const aiHTML = `
      <img src="ai.png" alt="AI" id="aiImage">
      <div class="ai-chat-area">
        My name is <strong>Ragyon</strong>. 🤖 I'm here to help you.
      </div>
    `;
    const aiChatBox = createChatBox(aiHTML, "ai-chat-box");
    chatContainer.appendChild(aiChatBox);
    chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: "smooth" });
    return; // ⛔ Don't call Gemini API for this
  }


  setTimeout(() => {
    const aiHTML = `
      <img src="ai.png" alt="AI" id="aiImage">
      <div class="ai-chat-area">
        <img src="loading.webp" alt="Loading..." id="load" width="13%">
      </div>
    `;
    const aiChatBox = createChatBox(aiHTML, "ai-chat-box");
    chatContainer.appendChild(aiChatBox);
    generateResponse(aiChatBox);
  }, 500);
}

prompt.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    handleChatResponse(prompt.value);
  }
});

submitBtn.addEventListener("click", () => {
  handleChatResponse(prompt.value);
});

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const base64string = e.target.result.split(",")[1];
    user.file = {
      mime_type: file.type,
      data: base64string
    };

    image.src = `data:${file.type};base64,${base64string}`;
    image.classList.add("choose");
  };

  reader.readAsDataURL(file);
});

imageBtn.addEventListener("click", () => {
  imageInput.click();
});



const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.lang = "en-US";
  recognition.interimResults = false;

  micBtn.addEventListener("click", () => {
    recognition.start();
    micBtn.classList.add("active");
  });

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    prompt.value = transcript;
    handleChatResponse(transcript); // Submit the recognized voice as chat
    micBtn.classList.remove("active");
  };

  recognition.onerror = (event) => {
    console.error("Voice input error:", event.error);
    micBtn.classList.remove("active");
  };

  recognition.onend = () => {
    micBtn.classList.remove("active");
  };
} else {
  micBtn.disabled = true;
  micBtn.title = "Voice input not supported in this browser.";
}




// Camera elements
const cameraBtn = document.getElementById("camera");
const cameraPopup = document.getElementById("cameraPopup");
const video = document.getElementById("cameraPreview");
const canvas = document.getElementById("snapshotCanvas");
const captureBtn = document.getElementById("captureBtn");
const closeCamera = document.getElementById("closeCamera");

let stream = null;

// Open camera popup
cameraBtn.addEventListener("click", async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
    cameraPopup.style.display = "flex";
  } catch (error) {
    alert("Camera access denied or not available.");
    console.error("Camera error:", error);
  }
});

// Capture image and add to chat
captureBtn.addEventListener("click", () => {
  const context = canvas.getContext("2d");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  // Convert to base64
  const base64Image = canvas.toDataURL("image/png").split(",")[1];

  // Store in user object
  user.file = {
    mime_type: "image/png",
    data: base64Image
  };

  // Optional: preview in the image button
  const imagePreview = document.querySelector("#image img");
  imagePreview.src = `data:image/png;base64,${base64Image}`;
  imagePreview.classList.add("choose");

  // Trigger chat with image
  handleChatResponse("Captured image");

  // Stop camera and close
  stopCamera();
});

// Close popup and stop camera
closeCamera.addEventListener("click", stopCamera);

// Stop camera function
function stopCamera() {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    stream = null;
  }
  video.srcObject = null;
  cameraPopup.style.display = "none";
}
