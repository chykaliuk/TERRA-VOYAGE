from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
class Site(SimpleHTTPRequestHandler):
    def list_directory(self,path):
        self.send_error(404)
    def send_head(self):
        parts=urlsplit(self.path).path.split('/')
        if any(s.startswith('.') or s=='runtime' for s in parts):
            self.send_error(404)
            return
        return super().send_head()
    def send_error(self,code,message=None,explain=None):
        if code!=404:
            return super().send_error(code,message,explain)
        body=Path('404.html').read_bytes()
        self.send_response(404)
        self.send_header('Content-type','text/html; charset=utf-8')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        if self.command!='HEAD':self.wfile.write(body)
if __name__=='__main__':
    print('TERRA VOYAGE  http://127.0.0.1:8740/  (Ctrl+C to stop)')
    ThreadingHTTPServer(('127.0.0.1',8740),Site).serve_forever()

