import UsersAPI from '@/api/Users';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IUsuario } from '@/types/Usuario';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface UsuarioModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedUsuario: IUsuario | null;
  onSuccess: () => void;
}

export default function UsuarioModal({ open, onOpenChange, selectedUsuario, onSuccess }: UsuarioModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<IUsuario>>({
    nome: '',
    email: '',
    tipo: 'user',
    senha: '',
  });

  const isEditing = !!selectedUsuario?.id;

  useEffect(() => {
    if (selectedUsuario) {
      setFormData({
        nome: selectedUsuario.nome,
        email: selectedUsuario.email,
        tipo: selectedUsuario.tipo || 'user',
        senha: '',
      });
    } else {
      setFormData({
        nome: '',
        email: '',
        tipo: 'user',
        senha: '',
      });
    }
  }, [selectedUsuario]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      tipo: value,
    }));
  };

  const handleSubmit = () => {
    setLoading(true);

    if (!formData.nome) {
      toast.error('O nome é obrigatório');
      setLoading(false);
      return;
    }

    if (!formData.email) {
      toast.error('O email é obrigatório');
      setLoading(false);
      return;
    }

    if (formData.senha && formData.senha.length < 6) {
      toast.error('A senha deve ter pelo menos 6 caracteres');
      setLoading(false);
      return;
    }

    // Create the request body
    const requestBody = {
      ...formData,
    };

    if (isEditing && selectedUsuario?.id) {
      requestBody.id = selectedUsuario.id;
    }

    // Make the API call
    let apiCall;

    if (isEditing) {
      apiCall = UsersAPI.update(requestBody);
    } else {
      apiCall = UsersAPI.create(requestBody);
    }

    apiCall
      .then((response) => {
        if (response.status === 200) {
          toast.success(isEditing ? 'Usuário atualizado com sucesso' : 'Usuário criado com sucesso');
          onOpenChange(false);
          onSuccess();
          return;
        }
        throw new Error();
      })
      .catch(() => {
        toast.error(isEditing ? 'Erro ao atualizar usuário' : 'Erro ao criar usuário');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  if (!open) return null;

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Usuário' : 'Novo Usuário'}</DialogTitle>
          <DialogDescription>Aqui você pode editar as informações de um usuário.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div>
            <Label htmlFor="nome" className="text-right">
              Nome
            </Label>
            <Input
              id="nome"
              name="nome"
              value={formData.nome || ''}
              onChange={handleChange}
              className="col-span-3  mt-1"
              placeholder="Digite o nome"
            />
          </div>
          <div>
            <Label htmlFor="email" className="text-right pt-2">
              Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={formData.email || ''}
              onChange={handleChange}
              className="col-span-3  mt-1"
              placeholder="email@exemplo.com"
            />
          </div>
          <div>
            <Label htmlFor="tipo" className="text-right">
              Tipo
            </Label>
            <Select value={formData.tipo || 'user'} onValueChange={handleSelectChange}>
              <SelectTrigger className="col-span-3 mt-1">
                <SelectValue placeholder="Selecione o tipo de usuário" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">Usuário</SelectItem>
                <SelectItem value="admin">Administrador</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="senha" className="text-right">
              Senha
            </Label>
            <Input
              type="password"
              id="senha"
              name="senha"
              value={formData.senha || ''}
              onChange={handleChange}
              className="col-span-3 mt-1"
              placeholder="Digite a senha do usuário"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-600 text-white hover:text-white"
          >
            {loading ? 'Salvando...' : isEditing ? 'Salvar' : 'Criar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
