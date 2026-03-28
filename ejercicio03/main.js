const http = require("http");
const repo = require("./repository/studentsRepository");

const PORT = 4000;

const server = http.createServer((req, res) => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    const { method, url } = req;

    // RUTA: GET /students
    if (url === "/students" && method === "GET") {
        res.statusCode = 200;
        res.end(JSON.stringify(repo.getAll()));
    }

    // RUTA: GET /students/:id
    else if (url.startsWith("/students/") && method === "GET") {
        const id = parseInt(url.split("/")[2]);
        const student = repo.getById(id);

        if (student) {
            res.statusCode = 200;
            res.end(JSON.stringify(student));
        } else {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: "Estudiante no encontrado" }));
        }
    }

    // RUTA: POST /students
    else if (url === "/students" && method === "POST") {
        let body = "";
        req.on("data", chunk => (body += chunk));
        req.on("end", () => {
            const data = JSON.parse(body);
            const missing = ["name", "email", "course", "phone"].filter(f => !data[f]);
            if (missing.length > 0) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: `Campos obligatorios faltantes: ${missing.join(", ")}` }));
                return;
            }
            const newStudent = repo.create(data);
            res.statusCode = 201;
            res.end(JSON.stringify(newStudent));
        });
    }

    // RUTA: PUT /students/:id
    else if (url.startsWith("/students/") && method === "PUT") {
        const id = parseInt(url.split("/")[2]);
        let body = "";
        req.on("data", chunk => (body += chunk));
        req.on("end", () => {
            const updated = repo.update(id, JSON.parse(body));
            if (updated) {
                res.statusCode = 200;
                res.end(JSON.stringify(updated));
            } else {
                res.statusCode = 404;
                res.end(JSON.stringify({ error: "Estudiante no encontrado" }));
            }
        });
    }

    // RUTA: DELETE /students/:id
    else if (url.startsWith("/students/") && method === "DELETE") {
        const id = parseInt(url.split("/")[2]);
        const deleted = repo.remove(id);

        if (deleted) {
            res.statusCode = 200;
            res.end(JSON.stringify(deleted));
        } else {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: "Estudiante no encontrado" }));
        }
    }

    // RUTA: POST /ListByStatus
    else if (url === "/ListByStatus" && method === "POST") {
        let body = "";
        req.on("data", chunk => (body += chunk));
        req.on("end", () => {
            const { status } = JSON.parse(body);
            if (!status) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: "El campo 'status' es obligatorio" }));
                return;
            }
            res.statusCode = 200;
            res.end(JSON.stringify(repo.getByStatus(status)));
        });
    }


    // RUTA: POST /ListByGrade
    else if (url === "/ListByGrade" && method === "POST") {
        let body = "";

        req.on("data", chunk => (body += chunk));

        req.on("end", () => {
            const { grade } = JSON.parse(body);

            // Validación
            if (grade === undefined || grade === null) {
                res.statusCode = 400;
                return res.end(JSON.stringify({ error: "El campo 'grade' es obligatorio" }));
            }

            if (isNaN(grade)) {
                res.statusCode = 400;
                return res.end(JSON.stringify({ error: "grade debe ser un número" }));
            }

            // Filtrar por nota EXACTA
            const result = repo.getAll().filter(s => s.grade === Number(grade));

            res.statusCode = 200;
            res.end(JSON.stringify(result));
        });
    }

    // Ruta no encontrada
    else {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: "Ruta no encontrada" }));
    }
});

server.listen(PORT, () => {
    console.log(`API corriendo en http://localhost:${PORT}`);
});