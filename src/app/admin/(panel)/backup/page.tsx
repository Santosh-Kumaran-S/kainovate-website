import { requireUser } from "@/lib/auth";

export default async function BackupPage() {
  await requireUser("backup");
  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-4xl">Backups</h1>
      <p className="mt-3 leading-relaxed">
        A complete backup has two parts: the <strong>database</strong> and the <strong>uploads folder</strong> (media and CVs).
      </p>
      <section className="mt-8 border border-graphite/25 p-6">
        <h2 className="font-serif text-2xl">1 · Content export (JSON)</h2>
        <p className="mt-2 text-sm leading-relaxed">
          Downloads all content, enquiries, applications and file metadata. Password hashes and sessions are never included.
        </p>
        <a href="/api/backup" className="mt-4 inline-block bg-graphite px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-mist hover:bg-blue">
          Download JSON export
        </a>
      </section>
      <section className="mt-6 border border-graphite/25 p-6">
        <h2 className="font-serif text-2xl">2 · Full backup (server)</h2>
        <p className="mt-2 text-sm leading-relaxed">
          Run <code>scripts/backup.sh</code> on the server (ideally from cron). It writes a timestamped PostgreSQL dump and an archive of the uploads folder, and prunes old backups. See <code>docs/MAINTENANCE.md</code>.
        </p>
        <pre className="mt-4 overflow-x-auto bg-graphite p-4 text-xs text-mist">0 3 * * *  cd /srv/kainovate &amp;&amp; ./scripts/backup.sh</pre>
      </section>
    </div>
  );
}
