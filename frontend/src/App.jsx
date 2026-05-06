import { useState } from 'react';

// --- Sub-componente Toggle ---
const Toggle = ({ label, active, onClick, desc }) => (
  <div onClick={onClick} style={{
    ...styles.toggleCard, 
    borderColor: active ? '#3b82f6' : '#334155',
    backgroundColor: active ? '#1e293b' : 'transparent'
  }}>
    <div style={{fontWeight: 'bold', fontSize: '13px'}}>{label}</div>
    <div style={{fontSize: '11px', color: '#94a3b8', marginBottom: '6px'}}>{desc}</div>
    <div style={{
      padding: '2px 6px', borderRadius: '4px', display: 'inline-block', fontSize: '9px', fontWeight: 'bold',
      backgroundColor: active ? '#10b981' : '#ef4444'
    }}>
      {active ? 'ON' : 'OFF'}
    </div>
  </div>
);

export default function App() {
  const [config, setConfig] = useState({ uiBlock: true, useIdempotency: true, lag: true });
  const [logs, setLogs] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cartKey, setCartKey] = useState(self.crypto.randomUUID());

  const addLog = (msg) => setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 15));

  // --- FUNCIÓN DE PAGO (Lógica Central) ---
  const sendPayment = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/pay', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(config.useIdempotency ? { 'x-idempotency-key': cartKey } : {})
        },
        body: JSON.stringify({ simulateLag: config.lag })
      });

      const data = await response.json();
      const status = response.status;

      if (status === 201) return { msg: `✅ PAGO EXITOSO (TX: ${data.transactionId})`, success: true };
      if (status === 200) return { msg: `🛡️ IDEMPOTENCIA: Bloqueado (Key ya usada)`, success: true };
      return { msg: `❌ Error ${status}`, success: false };
    } catch (err) {
      return { msg: `❌ FALLO DE RED`, success: false };
    }
  };

  // Acción del botón principal (Interfaz de Usuario)
  const handleUserClick = async () => {
    // Si ya está bloqueado por una compra previa, no hacer nada
    if (config.uiBlock && isProcessing) return;

    if (config.uiBlock) setIsProcessing(true);
    addLog(`🖱️ Click en botón pagar (Origen: Interfaz Usuario)`);
    
    const result = await sendPayment();
    addLog(result.msg);

    // Ajuste de Ingeniería: Si falló la red, desbloqueamos para reintentar.
    // Si fue exitoso o idempotente, el botón se queda bloqueado (isProcessing: true)
    if (!result.success && config.uiBlock) {
      setIsProcessing(false);
    }
  };

  // --- SIMULACIÓN DE TERMINAL (Ataque de Script Externo) ---
  const runTerminalAttack = async () => {
    addLog("💻 Iniciando script externo: 'bypass_ui_retry.sh'...");
    
    const promises = [1, 2, 3, 4].map(async (i) => {
      const res = await sendPayment();
      addLog(`🤖 Script Instancia ${i}: ${res.msg}`);
    });
    
    await Promise.all(promises);
  };

  const resetCart = () => {
    setCartKey(self.crypto.randomUUID());
    setLogs([]);
    setIsProcessing(false); // Liberamos el botón para la nueva compra
    addLog("🛒 Nuevo carrito generado. Listo para comprar.");
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>🧪 Engineering Lab: Idempotencia</h1>
        <p style={styles.subtitle}>ID de Compra X: <span style={{color: '#60a5fa'}}>{cartKey}</span></p>
      </header>
      
      <main style={styles.main}>
        {/* Panel de Control */}
        <div style={styles.panel}>
          <div style={styles.grid}>
            <Toggle label="Bloqueo UI" active={config.uiBlock} desc="Simula botón 'disabled'." onClick={() => setConfig({...config, uiBlock: !config.uiBlock})} />
            <Toggle label="Idempotencia" active={config.useIdempotency} desc="Lógica de seguridad Server-Side." onClick={() => setConfig({...config, useIdempotency: !config.useIdempotency})} />
            <Toggle label="Lag (2.5s)" active={config.lag} desc="Simula latencia de red real." onClick={() => setConfig({...config, lag: !config.lag})} />
          </div>
        </div>

        {/* Sección de Acción */}
        <div style={styles.actionArea}>
          <button 
            disabled={config.uiBlock && isProcessing}
            onClick={handleUserClick}
            style={{ 
              ...styles.payButton, 
              backgroundColor: (config.uiBlock && isProcessing) ? '#334155' : '#3b82f6', 
              cursor: (config.uiBlock && isProcessing) ? 'not-allowed' : 'pointer',
              border: (config.uiBlock && isProcessing) ? '1px solid #475569' : 'none'
            }}
          >
            {isProcessing ? 'TRANSACCIÓN FINALIZADA' : 'PAGAR $100'}
          </button>

          <div style={styles.terminalSection}>
            <p style={{fontSize: '11px', color: '#94a3b8', marginBottom: '8px', textAlign: 'left'}}>Simulación de Script (Bypass UI):</p>
            <button onClick={runTerminalAttack} style={styles.terminalBtn}>
              RUN: ./bypass_ui_retry.sh
            </button>
          </div>
          
          <button onClick={resetCart} style={styles.resetBtn}>Generar Nueva Compra (Reset)</button>
        </div>

        {/* Consola de Red */}
        <div style={styles.console}>
          <div style={styles.consoleHeader}>Output de Red & Logs del Servidor</div>
          <div style={styles.logList}>
            {logs.length === 0 && <p style={{color: '#334155'}}>Consola vacía...</p>}
            {logs.map((log, i) => <div key={i} style={styles.logEntry}>{log}</div>)}
          </div>
        </div>
      </main>
    </div>
  );
}

const styles = {
  container: { padding: '40px', backgroundColor: '#0f172a', color: '#f8fafc', minHeight: '100vh', fontFamily: 'monospace' },
  header: { marginBottom: '30px', textAlign: 'center' },
  title: { fontSize: '1.6rem', margin: 0, color: '#3b82f6' },
  subtitle: { color: '#64748b', fontSize: '0.8rem', marginTop: '5px' },
  main: { maxWidth: '700px', margin: '0 auto' },
  panel: { backgroundColor: '#1e293b', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #334155' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' },
  toggleCard: { padding: '10px', borderRadius: '6px', border: '1px solid', cursor: 'pointer', transition: '0.2s' },
  actionArea: { textAlign: 'center', marginBottom: '30px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' },
  payButton: { padding: '15px 20px', fontSize: '0.9rem', fontWeight: 'bold', color: 'white', borderRadius: '6px', width: '300px', transition: '0.3s' },
  terminalSection: { padding: '12px', backgroundColor: '#020617', borderRadius: '8px', border: '1px dashed #1e293b', width: '300px' },
  terminalBtn: { width: '100%', padding: '8px', backgroundColor: '#0f172a', color: '#10b981', border: '1px solid #10b981', borderRadius: '4px', fontSize: '10px', cursor: 'pointer', fontWeight: 'bold' },
  resetBtn: { background: 'none', border: 'none', color: '#475569', textDecoration: 'underline', cursor: 'pointer', fontSize: '11px', marginTop: '5px' },
  console: { backgroundColor: '#000', borderRadius: '6px', border: '1px solid #1e293b', overflow: 'hidden' },
  consoleHeader: { backgroundColor: '#0f172a', padding: '6px 12px', fontSize: '10px', color: '#475569', borderBottom: '1px solid #1e293b' },
  logList: { padding: '12px', height: '220px', overflowY: 'auto' },
  logEntry: { marginBottom: '4px', color: '#10b981', fontSize: '12px', borderLeft: '2px solid #10b981', paddingLeft: '8px' }
};