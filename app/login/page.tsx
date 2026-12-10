import HeaderLogin from "@/component/login/HeaderLogin";
import LoginForm from "@/component/login/LoginForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F2F7FF]">
      <HeaderLogin />
      <main className="flex-1">
        <div className="flex w-full items-center justify-center px-4 py-12">
          <LoginForm />
        </div>
      </main>
    </div>
  );
}
