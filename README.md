# 🧪 Engineering Lab: API Idempotency & UI Resilience

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Nodejs](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)

Este repositorio es un laboratorio experimental diseñado para demostrar la importancia de la **idempotencia** en sistemas distribuidos y arquitecturas de microservicios, específicamente en flujos críticos como el procesamiento de pagos.

El objetivo es visualizar cómo una protección en el Frontend (UI Blocking) es necesaria pero insuficiente, y cómo el Backend debe garantizar la integridad de los datos mediante **Idempotency Keys**.

---

## 🧐 El Problema: Pagos Duplicados
En sistemas reales, un pago puede duplicarse por tres razones principales:

1.  **User Error:** El usuario hace doble click en el botón de pagar por impaciencia o error.
2.  **Network Flakes:** La petición llega al servidor y el pago se procesa, pero la respuesta se pierde en el camino. El cliente (browser/app) reintenta la petición automáticamente.
3.  **Malicious/Automated Scripts:** Un atacante o un script mal configurado salta la interfaz de usuario y envía peticiones directas a la API ignorando las restricciones visuales.

---

## 🛠️ Tecnologías Utilizadas
*   **Frontend:** React.js (Vite) + CSS-in-JS.
*   **Backend:** Node.js + Express.
*   **Protocolo:** HTTP con Headers personalizados (`x-idempotency-key`).

---

## 🚀 Características del Laboratorio

### 1. Simulación de Latencia (Lag)
Permite añadir un retraso artificial de 2.5 segundos para observar comportamientos de **Race Conditions** y cómo el usuario interactúa con la UI mientras una petición está "en vuelo".

### 2. Bloqueo de UI (Client-Side)
Simula la primera línea de defensa: deshabilitar el botón de acción. En este lab, si la transacción es exitosa, el botón queda bloqueado permanentemente para ese carrito, comunicando un estado final al usuario y evitando clics accidentales.

### 3. Terminal de Ataque (Bypass UI)
Incluye un simulador de script externo (`bypass_ui_retry.sh`) que dispara múltiples peticiones `POST` en paralelo. Este módulo demuestra que, aunque el botón de la web esté gris o bloqueado, la API sigue expuesta si no tiene lógica de validación propia.

### 4. Motor de Idempotencia (Server-Side)
El servidor utiliza un caché basado en llaves únicas. Si recibe una llave ya procesada, ignora la lógica de negocio y devuelve la respuesta almacenada, garantizando que el cobro ocurra **exactamente una vez**.

---

## 🧪 Escenarios de Prueba (Experimentos)

| Experimento | Configuración | Acción | Resultado Esperado |
| :--- | :--- | :--- | :--- |
| **Control** | Idempotencia: **OFF** | Ejecutar Script Externo | **Falla:** Se generan múltiples transacciones para el mismo ID. |
| **Resiliencia** | Idempotencia: **ON** | Ejecutar Script Externo | **Éxito:** Solo se genera 1 transacción; el resto son filtradas (Status 200). |
| **UI UX** | UI Block: **ON** | Click en "Pagar" | El botón se bloquea y el usuario no puede reintentar manualmente. |

---

## 📦 Instalación y Uso

1. **Clonar el repositorio:**
   ```bash
   git clone [https://github.com/tu-usuario/nombre-del-repo.git](https://github.com/tu-usuario/nombre-del-repo.git)
