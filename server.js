const express = require('express');
const compression = require('compression');
const helmet = require('helmet');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "https://maps.googleapis.com", "https://www.google.com", "https://www.gstatic.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https://maps.googleapis.com", "https://*.googleapis.com", "https://images.unsplash.com"],
      connectSrc: ["'self'"],
      frameSrc: ["'self'", "https://www.google.com"],
      formAction: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// Compression
app.use(compression());

// Force HTTPS
app.use((req, res, next) => {
  if (req.headers['x-forwarded-proto'] && req.headers['x-forwarded-proto'] !== 'https') {
    return res.redirect(301, 'https://' + req.headers.host + req.url);
  }
  next();
});

// Remove .html extension
app.use((req, res, next) => {
  if (req.path !== '/' && !req.path.includes('.') && !req.path.startsWith('/api/')) {
    req.url = req.path + '.html';
  }
  next();
});

// Static files with caching
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: process.env.NODE_ENV === 'production' ? '7d' : 0,
  extensions: ['html'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Routes ----

// Contact form submission
app.post('/api/contact', (req, res) => {
  const { name, phone, email, message } = req.body;

  // Basic validation
  if (!email || !message) {
    return res.status(400).json({ error: 'Email and message are required.' });
  }

  // Log the submission (in production, would email or store)
  console.log('Contact form submission:', { name, phone, email, message: message.substring(0, 100) });

  // Return success - the form is for customer convenience
  res.json({ success: true, message: 'Thank you! We will get back to you soon. Go Gators!' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Sitemap
app.get('/sitemap.xml', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'sitemap.xml'));
});

// Explicit routes for clean URLs
const pages = ['menu', 'about', 'contact'];
pages.forEach(page => {
  app.get('/' + page, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', page + '.html'));
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404);
  if (req.accepts('html')) {
    res.sendFile(path.join(__dirname, 'public', '404.html'));
  } else {
    res.json({ error: 'Not found' });
  }
});

app.listen(PORT, () => {
  console.log('Hogan\'s Great Sandwiches server running on port ' + PORT);
});
