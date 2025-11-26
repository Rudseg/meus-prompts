import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';

// Exportação mínima do layout do site
export const WebsiteLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-slate-900 text-white p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-full" />
            <span className="font-bold text-xl">Rudseg Site</span>
          </div>
          <nav className="flex gap-4">
            <Link to="/">Home</Link>
            <Link to="/about">Sobre</Link>
            <Link to="/services">Serviços</Link>
            <Link to="/plans">Planos</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-slate-900 text-slate-300 p-6 text-center">
        © {new Date().getFullYear()} Rudseg
      </footer>
    </div>
  );
};

// Seção Home simplificada
export const Home: React.FC = () => {
  const { websiteData } = useData();
  return (
    <section className="py-8 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold mb-4">{websiteData?.services?.title ?? 'Nossos Serviços'}</h2>
        <p className="text-gray-600 mb-6">{websiteData?.services?.subtitle}</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {websiteData?.services?.items?.map((item) => (
            <div key={item.id} className="p-4 border rounded-lg h-full">
              <img src={item.imageUrl} alt={item.title} className="w-full h-32 object-cover rounded mb-2" />
              <h3 className="font-semibold">{item.title}</h3>
              <p className="text-sm text-gray-600">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Seção About simplificada
export const About: React.FC = () => {
  const { websiteData } = useData();
  return (
    <section className="py-8 bg-gray-50">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold mb-3">Sobre</h2>
        <p className="text-gray-700 mb-4">{websiteData?.about?.description}</p>
        {websiteData?.about?.imageUrl && (
          <img src={websiteData.about.imageUrl} alt="Sobre" className="rounded-lg shadow" />
        )}
      </div>
    </section>
  );
};

// Seção Services simplificada
export const Services: React.FC = () => {
  const { websiteData } = useData();
  return (
    <section className="py-8 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold mb-4">Serviços</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {websiteData?.services?.items?.map((item) => (
            <div key={item.id} className="border rounded-lg p-4">
              {item.imageUrl && <img src={item.imageUrl} alt={item.title} className="w-full h-28 object-cover rounded mb-2" />}
              <div className="font-semibold">{item.title}</div>
              <div className="text-sm text-gray-600">{item.description}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Seção Plans simplificada
export const Plans: React.FC = () => {
  const { websiteData } = useData();
  const plans = websiteData?.plans ?? [];
  return (
    <section className="py-8 bg-gray-50">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold mb-4">Planos</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p) => (
            <div key={p.id} className={`border rounded-lg p-6 bg-white ${p.recommended ? 'ring-2 ring-blue-500' : ''}`}>
              <div className="text-sm text-blue-600 uppercase font-semibold mb-2">{p.name}</div>
              <div className="text-4xl font-extrabold">{p.price}</div>
              <p className="text-sm text-gray-600 mb-4">por mês</p>
              <ul className="space-y-2 text-sm text-gray-700">
                {p.features.map((feat, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    {feat}
                  </li>
                ))}
              </ul>
              <button className="mt-4 w-full bg-blue-600 text-white py-2 rounded">Assinar</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Seção Blog simplificada
export const Blog: React.FC = () => {
  const { posts } = useData();
  return (
    <section className="py-8 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold mb-4">Blog</h2>
        {posts.length === 0 ? (
          <p className="text-gray-600">Em breve novidades...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {posts.slice(0, 3).map((post) => (
              <div key={post.id} className="border rounded-lg p-4">
                <img src={post.imageUrl} alt={post.title} className="w-full h-28 object-cover rounded mb-2" />
                <div className="font-semibold">{post.title}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

// Seção BlogPostView simplificada (placeholder)
export const BlogPostView: React.FC = () => (
  <section className="py-8 bg-white">
    <div className="container mx-auto px-4">
      <h2 className="text-2xl font-bold mb-4">Postagem</h2>
      <p>Conteúdo do post...</p>
    </div>
  </section>
);

export default WebsiteLayout;