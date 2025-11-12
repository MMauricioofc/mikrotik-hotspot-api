const express = require("express");
const bodyParser = require("body-parser");
const { RouterOSAPI } = require("node-routeros");
const config = require("./config");

const app = express();
app.use(bodyParser.json());

const conn = new RouterOSAPI({
  host: config.mikrotik.host,
  user: config.mikrotik.user,
  password: config.mikrotik.password,
  port: config.mikrotik.port
});

// Conectar ao MikroTik
conn.connect()
  .then(() => console.log("Conectado ao MikroTik"))
  .catch(err => console.error("Erro na conexão:", err));

// Endpoints

// Gerar usuário/voucher
app.post("/vouchers", async (req, res) => {
  const { name, password, profile } = req.body;
  if (!name || !password) return res.status(400).json({ error: "Faltando name ou password" });

  try {
    await conn.write("/ip/hotspot/user/add", [
      `=name=${name}`,
      `=password=${password}`,
      profile ? `=profile=${profile}` : ""
    ]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.toString() });
  }
});

// Deletar usuário
app.delete("/vouchers/:name", async (req, res) => {
  const { name } = req.params;
  try {
    await conn.write("/ip/hotspot/user/remove", [`=numbers=${name}`]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.toString() });
  }
});

// Listar usuários online
app.get("/hotspot/active", async (req, res) => {
  try {
    const active = await conn.write("/ip/hotspot/active/print");
    res.json(active);
  } catch (err) {
    res.status(500).json({ error: err.toString() });
  }
});

// Contar usuários online
app.get("/hotspot/active/count", async (req, res) => {
  try {
    const active = await conn.write("/ip/hotspot/active/print");
    res.json({ count: active.length });
  } catch (err) {
    res.status(500).json({ error: err.toString() });
  }
});

// Start server
app.listen(config.server.port, () => console.log(`API rodando na porta ${config.server.port}`));
