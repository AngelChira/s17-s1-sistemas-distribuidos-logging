const fs = require("fs");
const path = require("path");

// Rutas para persistencia (Volumen Docker)
const DATA_DIR = "/data";
const CHECKPOINT_FILE = path.join(DATA_DIR, "checkpoint.json");
const LOG_FILE = path.join(DATA_DIR, "transaction_log.jsonl");

// --- ESTADO EN MEMORIA ---
let state = {
  balance: 0,
  lastProcessedId: 0,
};

// --- 1. FUNCIÓN DE RECUPERACIÓN (AL INICIO) ---
function recover() {
  console.log("--- 🚑 INICIANDO RECUPERACIÓN ---");

  // A. Cargar último Checkpoint
  if (fs.existsSync(CHECKPOINT_FILE)) {
    const data = fs.readFileSync(CHECKPOINT_FILE);
    state = JSON.parse(data);
    console.log(
      `✅ Checkpoint cargado. Balance: ${state.balance}, Último ID: ${state.lastProcessedId}`
    );
  } else {
    console.log("ℹ️ No hay checkpoint previo. Iniciando desde cero.");
  }

  // B. Replay de Logs (Message Logging)
  if (fs.existsSync(LOG_FILE)) {
    const fileContent = fs.readFileSync(LOG_FILE, "utf-8");
    const lines = fileContent.split("\n").filter((line) => line.trim() !== "");

    console.log(`🔄 Analizando ${lines.length} entradas de log para replay...`);

    let replayedCount = 0;
    lines.forEach((line) => {
      try {
        const logEntry = JSON.parse(line);
        // Solo reproducimos si el mensaje es POSTERIOR al checkpoint
        if (logEntry.id > state.lastProcessedId) {
          state.balance += logEntry.amount; // Re-aplicar lógica
          state.lastProcessedId = logEntry.id;
          replayedCount++;
        }
      } catch (e) {
        /* Ignorar líneas corruptas */
      }
    });
    console.log(
      `✅ Recuperación completada. Se reprodujeron ${replayedCount} mensajes. Estado Final: ${state.balance}`
    );
  }
  console.log("-------------------------------------");
}

// --- 2. LOGGING OPTIMISTA ---
function processTransaction(amount) {
  const transactionId = Date.now();

  // PASO 1: Procesar en memoria INMEDIATAMENTE (Alta velocidad)
  // No esperamos al disco. Esto es "Optimista".
  state.balance += amount;
  state.lastProcessedId = transactionId;

  console.log(
    `⚡ Procesado (Optimista): +${amount} | Balance actual: ${state.balance}`
  );

  // PASO 2: Guardar en Log ASÍNCRONAMENTE (Background)
  const logEntry = JSON.stringify({ id: transactionId, amount: amount });
  fs.appendFile(LOG_FILE, logEntry + "\n", (err) => {
    if (err)
      console.error("❌ Error escribiendo log (Riesgo de datos perdidos)");
  });
}

// --- 3. CHECKPOINTING POR TIEMPO ---
setInterval(() => {
  console.log("💾 [CHECKPOINT] Guardando estado completo en disco...");
  // Guardamos síncronamente para asegurar consistencia del snapshot
  fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(state));
}, 5000);
// Cada 5 segundos [cite: 88]

// --- EJECUCIÓN PRINCIPAL ---

// 1. Intentar recuperarse al encender
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}
recover();

// 2. Simular tráfico de transacciones
let count = 0;
const trafficInterval = setInterval(() => {
  processTransaction(10); // Sumar 10 cada vez
  count++;

  // 3. SIMULAR CAÍDA (CRASH) después de 12 transacciones
  if (count === 12) {
    console.log("🔥 ¡CRITICAL FAILURE! Simulating crash...");
    process.exit(1); // Matar el proceso
  }
}, 800); // Una transacción cada 0.8 segundos
