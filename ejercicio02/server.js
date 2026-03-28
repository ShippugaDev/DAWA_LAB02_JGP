const http = require("http");
const fs = require("fs");
const path = require("path");
const handlebars = require("handlebars");

const PORT = 3000;

function renderView(viewName, data, res) {
    const filePath = path.join(__dirname, "views", viewName);
    fs.readFile(filePath, "utf-8", (err, templateData) => {
        if (err) {
            res.statusCode = 500;
            res.end("Error interno del servidor");
            return;
        }
        const template = handlebars.compile(templateData);
        const html = template(data);
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(html);
    });
}

const server = http.createServer((req, res) => {
    if (req.url === "/") {
        renderView("home.hbs", {
            title: "Servidor con Handlebars",
            welcomeMessage: "Bienvenido al laboratorio de Node.js",
            day: new Date().toLocaleDateString("es-PE"),
            students: ["Ana", "Luis", "Pedro", "María"],
        }, res);

    } else if (req.url === "/about") {
        renderView("about.hbs", {
            courseName: "Desarrollo de Aplicaciones Web",
            teacher: "Prof. García",
            cycle: "2026-I",
            date: new Date().toLocaleDateString("es-PE"),
            description: "Curso de programacion web con Node.js y tecnologias modernas.",
        }, res);

    } else if (req.url === "/students") {
        const studentsData = [
            { name: "Ana López",    grade: 18 },
            { name: "Luis Torres",  grade: 14 },
            { name: "Pedro Díaz",   grade: 16 },
            { name: "María Ruiz",   grade: 11 },
            { name: "Carlos Vega",  grade: 19 },
            { name: "Sofía Mora",   grade: 13 },
            { name: "Diego Ríos",   grade: 17 },
        ].map(s => ({ ...s, highlight: s.grade > 15 }));

        renderView("students.hbs", { students: studentsData }, res);

    } else {
        res.statusCode = 404;
        res.end("<h1>404 - Página no encontrada</h1>");
    }
});

server.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
