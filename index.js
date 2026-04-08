const { ImapFlow } = require('imapflow');
const express = require('express');
const app = express();
app.use(express.json());

app.post('/', async (req, res) => {
  const { host, port, user, password, label } = req.body;
  
  const client = new ImapFlow({
    host,
    port,
    secure: true,
    auth: { user, pass: password },
    logger: false,
  });

  try {
    await client.connect();
    const emails = [];

    await client.mailboxOpen(label);

    for await (const msg of client.fetch('1:*', { 
      envelope: true, 
      source: true 
    })) {
      const body = new TextDecoder().decode(msg.source);
      emails.push({
        id: msg.envelope.messageId,
        date: msg.envelope.date,
        subject: msg.envelope.subject,
        body,
      });
    }

    await client.logout();
    res.json(emails);

  } catch (err) {
    console.error('IMAP error:', err);
    res.status(500).json({ error: String(err) });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`IMAP proxy running on port ${PORT}`));
