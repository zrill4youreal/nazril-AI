// Simple client-side chat that calls OpenAI Chat Completions API.
// NOTE: calling the API directly from browser can expose your API key.
// For production, add a server-side proxy that keeps the key secret.

const chatEl = document.getElementById('chat');
const sendBtn = document.getElementById('sendBtn');
const promptEl = document.getElementById('prompt');
const apiKeyEl = document.getElementById('apiKey');
const modelEl = document.getElementById('model');
const systemEl = document.getElementById('system');
const clearBtn = document.getElementById('clearBtn');

// load saved
apiKeyEl.value = localStorage.getItem('zr_api_key') || '';
modelEl.value = localStorage.getItem('zr_model') || 'gpt-4o-mini';
systemEl.value = localStorage.getItem('zr_system') || '';

function appendMessage(text, role='assistant'){
  const wrapper = document.createElement('div');
  wrapper.className = 'msg ' + (role === 'user' ? 'user' : 'assistant');
  const bubble = document.createElement('div');
  bubble.className = 'bubble ' + (role === 'user' ? 'user' : '');
  bubble.textContent = text;
  wrapper.appendChild(bubble);
  chatEl.appendChild(wrapper);
  chatEl.scrollTop = chatEl.scrollHeight;
}

async function callOpenAI(messages){
  const key = apiKeyEl.value.trim();
  if(!key){alert('Masukkan API key terlebih dahulu.');return null}

  // save preferences
  localStorage.setItem('zr_api_key', key);
  localStorage.setItem('zr_model', modelEl.value);
  localStorage.setItem('zr_system', systemEl.value);

  try{
    const payload = {
      model: modelEl.value,
      messages: messages
    };

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + key
      },
      body: JSON.stringify(payload)
    });

    if(!res.ok){
      const errText = await res.text();
      throw new Error('API error: ' + res.status + ' — ' + errText);
    }

    const data = await res.json();
    const content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    return content || 'Tidak ada jawaban.';
  }catch(e){
    console.error(e);
    return 'Terjadi kesalahan: ' + e.message;
  }
}

sendBtn.addEventListener('click', async ()=>{
  const text = promptEl.value.trim();
  if(!text) return;

  appendMessage(text, 'user');
  promptEl.value = '';

  const sys = systemEl.value.trim();
  const messages = [];
  if(sys) messages.push({role:'system', content: sys});
  messages.push({role:'user', content: text});

  appendMessage('Sedang mengetik...');
  const aiResponse = await callOpenAI(messages);
  const last = chatEl.lastChild;
  if(last && last.textContent.includes('Sedang mengetik')) chatEl.removeChild(last);

  appendMessage(aiResponse, 'assistant');
});

clearBtn.addEventListener('click', ()=>{chatEl.innerHTML=''; localStorage.removeItem('zr_conversation');});

promptEl.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter' && !e.shiftKey){
    e.preventDefault(); sendBtn.click();
  }
});