import React, { useState, useRef } from 'react';
import { Card, Button, Input } from '../components/Common';
import { useData } from '../contexts/DataContext';
import { BlogPost } from '../types';
import { Plus, Edit2, Trash2, Search, Image as ImageIcon, Camera, Calendar, User as UserIcon, Tag, Loader2 } from 'lucide-react';

const BlogManager: React.FC = () => {
  const { posts, addPost, updatePost, deletePost, currentUser, loadingPosts } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<Partial<BlogPost>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenModal = (post?: BlogPost) => {
    if (post) {
      setFormData(post);
    } else {
      setFormData({
        title: '',
        excerpt: '',
        content: '',
        imageUrl: '',
        author: currentUser.name,
        date: new Date().toISOString(),
        category: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.id) {
      await updatePost(formData as BlogPost);
    } else {
      const { id, ...newPostData } = formData;
      await addPost({ 
        ...newPostData, 
        author: currentUser.name,
        date: new Date().toISOString()
      });
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este artigo?')) {
      await deletePost(id);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredPosts = posts.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.category && p.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900">Gerenciar Blog</h1>
            <p className="text-gray-500">Crie e edite artigos para o blog do site.</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Artigo
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder="Buscar artigo..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </Card>

      {loadingPosts ? (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            <p className="ml-4 text-gray-500">Carregando artigos...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map(post => (
            <Card key={post.id} className="overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
                <div className="h-48 w-full bg-gray-100 relative">
                    {post.imageUrl ? (
                        <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-300">
                            <ImageIcon className="w-12 h-12" />
                        </div>
                    )}
                    <div className="absolute top-2 right-2 flex gap-2">
                        <button onClick={() => handleOpenModal(post)} className="bg-white p-2 rounded-full shadow hover:text-emerald-600">
                            <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(post.id)} className="bg-white p-2 rounded-full shadow hover:text-red-600">
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 mb-2 text-xs text-emerald-600 font-bold uppercase tracking-wider">
                        <Tag className="w-3 h-3" /> {post.category || 'Geral'}
                    </div>
                    <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">{post.title}</h3>
                    <p className="text-sm text-gray-500 line-clamp-3 mb-4 flex-1">{post.excerpt}</p>
                    
                    <div className="flex items-center justify-between text-xs text-gray-400 pt-4 border-t border-gray-100">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3"/> {new Date(post.date).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1"><UserIcon className="w-3 h-3"/> {post.author}</span>
                    </div>
                </div>
            </Card>
            ))}
            {filteredPosts.length === 0 && (
                <div className="col-span-full text-center py-12 text-gray-500 bg-white rounded-xl border border-dashed">
                    Nenhum artigo encontrado.
                </div>
            )}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {formData.id ? 'Editar Artigo' : 'Novo Artigo'}
              </h2>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                      <Input 
                        label="Título do Artigo" 
                        value={formData.title} 
                        onChange={e => setFormData({...formData, title: e.target.value})}
                        required
                        placeholder="Ex: 5 Dicas de Segurança..."
                      />
                      <Input 
                        label="Categoria" 
                        value={formData.category} 
                        onChange={e => setFormData({...formData, category: e.target.value})}
                        placeholder="Ex: Dicas, Tecnologia, Institucional"
                      />
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Resumo (Excerpt)</label>
                        <textarea 
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm h-24"
                            value={formData.excerpt}
                            onChange={e => setFormData({...formData, excerpt: e.target.value})}
                            placeholder="Breve descrição que aparece nos cards..."
                        />
                      </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Imagem de Capa</label>
                    <div 
                        className="relative w-full h-64 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer group overflow-hidden hover:border-emerald-500 transition-colors"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {formData.imageUrl ? (
                            <img src={formData.imageUrl} className="w-full h-full object-cover" />
                        ) : (
                            <div className="flex flex-col items-center text-gray-400">
                                <ImageIcon className="w-10 h-10 mb-2" />
                                <span className="text-sm">Adicionar Imagem</span>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera className="w-10 h-10 text-white" />
                        </div>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*" 
                            onChange={handleImageUpload}
                        />
                    </div>
                  </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Conteúdo do Artigo</label>
                  <textarea 
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm h-64 font-mono"
                      value={formData.content}
                      onChange={e => setFormData({...formData, content: e.target.value})}
                      placeholder="Escreva o conteúdo completo do artigo aqui..."
                  />
                  <p className="text-xs text-gray-400 mt-1">Dica: Quebras de linha serão respeitadas no site.</p>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Salvar Publicação</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogManager;