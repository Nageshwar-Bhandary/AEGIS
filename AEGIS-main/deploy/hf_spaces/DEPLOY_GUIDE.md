# How to Deploy AEGIS 24/7 Cloud Node to Hugging Face Spaces

Hugging Face Spaces provides **Free 2 vCPU + 16 GB RAM** with a permanent, 24/7 HTTPS domain. Once deployed, anyone with your mobile APK can run live Whisper transcription and Voice Deepfake AI analysis from anywhere in the world without needing your laptop running!

---

### Step 1: Create a Free Hugging Face Space (30 seconds)
1. Go to [huggingface.co/new-space](https://huggingface.co/new-space).
2. Set **Space name**: `aegis-edge` (or any name you prefer).
3. Set **License**: `mit` (or Apache 2.0).
4. Select **Space SDK**: **Docker** (Blank).
5. Set **Space hardware**: **Free (CPU basic • 2 vCPU • 16 GB RAM)**.
6. Click **Create Space**.

---

### Step 2: Push the Files to Your Space
Open PowerShell or Git Bash and run:
```powershell
# 1. Clone your newly created space (replace <your-username> with your HF username)
git clone https://huggingface.co/spaces/<your-username>/aegis-edge C:\Users\sruja\aegis-edge-space

# 2. Copy the deploy files into the cloned repository
Copy-Item -Recurse -Force e:\project\Major_project\deploy\hf_spaces\* C:\Users\sruja\aegis-edge-space\

# 3. Commit and push
cd C:\Users\sruja\aegis-edge-space
git add .
git commit -m "feat: deploy AEGIS 24/7 edge server"
git push
```
*(If prompted for credentials, use your Hugging Face username and your Access Token from [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)).*

---

### Step 3: Get Your 24/7 Public URL
Once pushed:
1. Hugging Face will automatically build the Docker image and start the container in 1–2 minutes.
2. In your Space page, click the three dots (`...`) at top right -> **Embed this Space** or check Direct URL.
3. Your direct API URL is:
   `https://<your-username>-aegis-edge.hf.space`
4. Test it in your browser:
   `https://<your-username>-aegis-edge.hf.space/api/health`
   Should return: `{"status": "online", "models_ready": true, ...}`

---

### Step 4: Connect Your Mobile APK
1. Open the **AEGIS** app on your phone.
2. Tap the top-right network badge.
3. Tap the **Cloud (Hugging Face)** preset chip (or type your custom URL).
4. Tap **Test Ping** -> You will see:
   `Connected • Faster-Whisper + ONNX Online`
5. Tap **Save & Apply**.
Now, your mobile app runs 24/7 live AI verification anywhere in the world!
