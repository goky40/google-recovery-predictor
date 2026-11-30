#!/usr/bin/env python3
"""Local-only standard-library server with SQLite persistence. No external dependencies."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json, sqlite3, os
ROOT = Path(__file__).resolve().parent
DB = ROOT / 'data' / 'predictor.sqlite3'

def connect():
    DB.parent.mkdir(exist_ok=True)
    c=sqlite3.connect(DB); c.row_factory=sqlite3.Row
    c.execute('CREATE TABLE IF NOT EXISTS snapshots (id INTEGER PRIMARY KEY CHECK(id=1), payload TEXT NOT NULL, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)')
    c.execute('CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, date TEXT NOT NULL, type TEXT NOT NULL, result TEXT NOT NULL, method TEXT)')
    c.commit(); return c
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw): super().__init__(*a,directory=str(ROOT),**kw)
    def _json(self,code,obj):
        raw=json.dumps(obj,ensure_ascii=False).encode(); self.send_response(code); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Content-Length',str(len(raw))); self.send_header('Cache-Control','no-store'); self.end_headers(); self.wfile.write(raw)
    def do_GET(self):
        if self.path=='/api/health': return self._json(200,{'ok':True,'database':'sqlite','scope':'localhost-only'})
        if self.path=='/api/state':
            c=connect(); row=c.execute('SELECT payload FROM snapshots WHERE id=1').fetchone(); ev=[dict(x) for x in c.execute('SELECT id,date,type,result,method FROM events ORDER BY date')]; c.close()
            payload=json.loads(row['payload']) if row else {}
            payload['events']=ev or payload.get('events',[]); return self._json(200,payload)
        return super().do_GET()
    def do_POST(self):
        if self.path!='/api/sync': return self._json(404,{'error':'not found'})
        try:
            n=int(self.headers.get('Content-Length','0')); data=json.loads(self.rfile.read(n) or b'{}')
            c=connect(); c.execute('INSERT INTO snapshots(id,payload) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload, updated_at=CURRENT_TIMESTAMP',(json.dumps({'case':data.get('case'),'result':data.get('result')},ensure_ascii=False),))
            c.execute('DELETE FROM events')
            for e in data.get('events',[]):
                c.execute('INSERT OR REPLACE INTO events(id,date,type,result,method) VALUES(?,?,?,?,?)',(e.get('id'),e.get('date'),e.get('type'),e.get('result'),e.get('method')))
            c.commit(); c.close(); return self._json(200,{'ok':True})
        except Exception as ex: return self._json(400,{'error':str(ex)})
    def log_message(self,fmt,*args): print('%s - %s'%(self.address_string(),fmt%args))
if __name__=='__main__':
    host=os.environ.get('GRA_HOST','127.0.0.1'); port=int(os.environ.get('GRA_PORT','8765'))
    print(f'Google Recovery Predictor running at http://{host}:{port}')
    print('Local-only server. Do not expose this development server to the public internet.')
    ThreadingHTTPServer((host,port),Handler).serve_forever()