document.addEventListener("DOMContentLoaded", () => {
  // --- VARIABLES GLOBALES DEL DOM ---
  const analyzeBtn = document.getElementById("analyzeBtn");
  const inputText = document.getElementById("inputText");
  const resultContainer = document.getElementById("resultContainer");
  const resultText = document.getElementById("resultText");
  const inputEmail = document.getElementById("inputEmail");
  const lottieContainer = document.getElementById("lottieContainer");
  const contactBtn = document.getElementById("contactBtn");
 // const horneroAnimation = document.getElementById("hornero-animation");
  
  // Tu clave de API y URL de Apps Script
  const API_KEY = "chooseyourAPIKeyHere"; // Reemplaza con tu clave de API de Google Cloud
  const APPS_SCRIPT_URL = 'ChooseyourAppsScriptURLHere'; // Reemplaza con tu URL de Apps Script
  
  // --- Función para convertir Markdown a HTML (CORREGIDA) ---
  const markdownToHtml = (markdown) => {
    if (!markdown) return '';
    
    // CORRECCIÓN: Inicializar la variable 'html'
    let html = markdown; 
    
    // 1. Convertir encabezados de nivel 3 (###) a <h2> o <h3>
    html = html.replace(/^###\s*(.*)$/gm, '<h2>$1</h2>');

    // 2. Convertir las negritas Markdown (**texto**) a negrita HTML (<b>texto</b>)
    html = html.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
    
    // 3. Convertir líneas divisorias (---) a <hr>
    html = html.replace(/^---\s*$/gm, '<hr>');

    // 4. Convertir saltos de línea doble (\n\n) a <p> para párrafos
    html = html.replace(/\n{2,}/g, '<p>');

    // 5. Convertir saltos de línea simple (\n) a <br>
    html = html.replace(/\n/g, '<br>');
    return html;
  };

  // --- Función para guardar datos en Google Sheets ---
  const saveLeadToSheet = async (email, proceso, respuestaIA, interesado = 'NO') => {
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors", 
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: JSON.stringify({ email, proceso, respuestaIA, interesado })
      });
      console.log("Lead saved to Google Sheets.");
    } catch (error) {
      console.error("Error saving lead to Sheets:", error);
    }
  };

  if (!analyzeBtn) return; // evita errores si el script carga en otra página

  // ------------------------------------------------------------------
  // --- 1. LISTENER del botón "Analizar proceso" (Carga Larga) ---
  // ------------------------------------------------------------------
  analyzeBtn.addEventListener("click", async () => {
    const text = inputText.value.trim();
    const email = inputEmail.value.trim();

    if (!text) {
      alert("Please write your process before analyzing it.");
      return;
    }
    if (!email || !email.includes('@')) {
      alert("Please enter a valid email to receive your analysis.");
      return;
    }

    // ***** INICIO DEL ESTADO DE CARGA (ANÁLISIS) *****
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = 'Analizando...';
    resultContainer.style.display = "block";
    if (contactBtn) contactBtn.style.display = 'none';

    // OCULTAR TEXTO y MOSTRAR LOTTIE
    resultText.style.display = 'none'; 
    if (lottieContainer) lottieContainer.style.display = 'block'; 
    //if (horneroAnimation) horneroAnimation.play(); // ¡INICIA EL HORNERO!
    // ************************************************

    const prompt = `
Briefly analyze the following workflow and generate a consultative diagnostic using clear, professional language. 
Structure your response using the following sections:

**Summary of the detected process:**  
(2 or 3 sentences max)

**Main inefficiencies:**  
- (max 3 key points)

**Opportunities for automation or improvement:**  
- (max 3 concrete points)

**Recommended tools or integrations:**  
- (mention specific tools or approaches)

**How Furnarius Lab can help:**  
Furnarius Lab can act as a technical partner to design, implement, and maintain these automation and AI solutions.

User text:
${text}
`;
    let iaOutput = '';
    
    try {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + API_KEY
    ,{
      method: "POST",
      headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      }),
    }
      );

      const data = await response.json();
      iaOutput = data?.candidates?.[0]?.content?.parts?.[0]?.text; 

      if (!iaOutput) {
        resultText.textContent = "⚠️ Could not generate a response. Try describing a simpler process.";
        return; 
      }
      
      // Mostrar resultado
      console.log("Respuesta completa:", data);
      resultText.textContent = iaOutput;
      resultText.innerHTML = markdownToHtml(iaOutput); 
      //if (contactBtn) contactBtn.style.display = 'block';

      // -----------------------------------------------------
      // 2. GUARDAR LEAD EN GOOGLE SHEETS
      // -----------------------------------------------------
      await saveLeadToSheet(email, text, iaOutput);
      
    } catch (error) {
      console.error("Connection error:", error);
      // Shows a more helpful message in case of error 503
      resultText.textContent = "🚫 Error connecting to the API. If this error persists, check your API key restrictions in Google Cloud (Error 503).";
    } finally {
        // ***** FIN DEL ESTADO DE CARGA (CRÍTICO) *****
       // if (horneroAnimation) horneroAnimation.stop(); // ¡DETIENE LA ANIMACIÓN!
       
        if (lottieContainer) lottieContainer.style.display = 'none'; // Oculta Lottie
        
        analyzeBtn.disabled = false; // Habilita el botón
        analyzeBtn.textContent = 'Analyze process'; 
        analyzeBtn.disabled = true; // Evita múltiples envíos
        resultText.style.display = 'block'; // Muestra el resultado o el error
          if (iaOutput && contactBtn) {
            contactBtn.style.display = 'block';
          }
        // **********************************************
    }
  });

  // -----------------------------------------------------\
  // --- 2. LISTENER del botón "Implementemos esto juntos" ---\
  // -----------------------------------------------------
if (contactBtn) {
      contactBtn.addEventListener("click", async () => {
          const email = inputEmail.value.trim();
          const text = inputText.value.trim(); 
          const respuestaIA = resultText.textContent; 
          
          contactBtn.disabled = true;
          contactBtn.textContent = 'Saving request... 💾';

          // Marcamos en la hoja de Google Sheets que este lead está interesado
          await saveLeadToSheet(email, text, respuestaIA, 'SI');


          // Opcional: Deshabilitar el botón para evitar doble envío
          contactBtn.textContent = 'Request sent! We will contact you soon.';
  });
}
});