from http.server import BaseHTTPRequestHandler, HTTPServer
import json

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.end_headers()
        res = {"status": "aktif", "pesan": "Server Python Bidzen siap!"}
        self.wfile.write(json.dumps(res).encode())

    def log_message(self, format, *args):
        pass

if __name__ == '__main__':
    server = HTTPServer(('127.0.0.1', 5000), Handler)
    print("🐍 Server Python berjalan di port 5000")
    server.serve_forever()
