import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../src/integrations/supabase/client';
import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';

const Login = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        navigate('/dashboard');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-[40%] -left-[20%] w-[80%] h-[80%] bg-blue-600/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-[40%] -right-[20%] w-[80%] h-[80%] bg-emerald-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Botão de Voltar ao Site */}
      <Link 
        to="/" 
        className="absolute left-6 top-6 flex items-center gap-2 text-slate-400 hover:text-white transition-colors z-20 group"
      >
          <div className="p-2 bg-white/10 rounded-full group-hover:bg-white/20 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium">Voltar ao Site</span>
      </Link>

      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col mt-12 sm:mt-0">
        <div className="p-8 pb-4 text-center relative">
            <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg rotate-3">
              <span className="text-white font-bold text-3xl">R</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Acesse sua Conta</h1>
            <p className="text-gray-500 text-sm mt-1">Ou crie uma nova para começar</p>
        </div>
        <div className="px-8 py-6">
          <Auth
            supabaseClient={supabase}
            appearance={{ theme: ThemeSupa }}
            providers={[]}
            theme="light"
            view="sign_in"
            localization={{
              variables: {
                sign_in: {
                  email_label: 'Seu e-mail',
                  password_label: 'Sua senha',
                  email_input_placeholder: 'seu@email.com',
                  password_input_placeholder: 'Sua senha',
                  button_label: 'Entrar',
                  loading_button_label: 'Entrando...',
                  link_text: 'Já tem uma conta? Entre',
                },
                sign_up: {
                  email_label: 'Seu e-mail',
                  password_label: 'Crie uma senha',
                  email_input_placeholder: 'seu@email.com',
                  password_input_placeholder: 'Crie uma senha segura',
                  button_label: 'Cadastrar',
                  loading_button_label: 'Cadastrando...',
                  link_text: 'Não tem uma conta? Cadastre-se',
                  confirmation_text: 'Verifique seu e-mail para o link de confirmação.',
                },
                forgotten_password: {
                    link_text: 'Esqueceu sua senha?',
                    email_label: 'Seu e-mail',
                    email_input_placeholder: 'seu@email.com',
                    button_label: 'Enviar instruções',
                    loading_button_label: 'Enviando...',
                    confirmation_text: 'Verifique seu e-mail para o link de recuperação.'
                },
                update_password: {
                    password_label: 'Nova senha',
                    password_input_placeholder: 'Sua nova senha',
                    button_label: 'Atualizar senha',
                    loading_button_label: 'Atualizando...',
                    confirmation_text: 'Sua senha foi atualizada.'
                }
              },
            }}
            redirectTo={`${window.location.origin}/dashboard`}
          />
        </div>
      </div>
    </div>
  );
};

export default Login;