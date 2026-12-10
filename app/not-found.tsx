import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-bold">Không tìm thấy trang</h1>
      <Link className="text-primary underline" href="/">
        Về trang chủ
      </Link>
    </main>
  );
}
