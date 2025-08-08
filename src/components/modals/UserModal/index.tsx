import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { CompanyMultiSelect } from '@/components/ui/company-multi-select';
import { CompanyUnityMultiSelect } from '@/components/ui/company-unity-multi-select';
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
import { useCompaniesStore } from '@/store/admin/companiesStore';
import { useUsersStore } from '@/store/admin/usersStore';
import { IUser, UserTypesEnum } from '@/types/User';
import { Check, EyeIcon, EyeOffIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface UserModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedUser: IUser | null;
  mode?: 'create' | 'edit' | 'view';
  onSuccess: () => void;
}

// Extended interface to support multi-select company unities and companies
interface ExtendedUserFormData extends Partial<IUser> {
  companyUnityIds?: string[];
  companiesUser?: string[]; // All companies this user has access to
}

export default function UserModal({ open, onOpenChange, selectedUser, mode = 'create', onSuccess }: UserModalProps) {
  const { createUser, updateUser } = useUsersStore();
  const { companies, getCompanies } = useCompaniesStore();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [formData, setFormData] = useState<ExtendedUserFormData>({
    name: '',
    email: '',
    password: '',
    type: UserTypesEnum.USER,
    isActive: true,
    companyId: '',
    companyUnityIds: [],
    companiesUser: [],
  });

  const isEditing = !!selectedUser?._id;
  const isViewing = mode === 'view';
  const isReadOnly = isViewing;

  // Fetch companies when component mounts
  useEffect(() => {
    if (companies.length === 0) {
      getCompanies().catch(console.error);
    }
  }, [companies.length, getCompanies]);

  useEffect(() => {
    if (selectedUser) {
      setFormData({
        name: selectedUser.name || '',
        email: selectedUser.email || '',
        password: '', // Don't pre-fill password for security
        type: selectedUser.type || UserTypesEnum.USER,
        isActive: selectedUser.isActive ?? true,
        companyId: selectedUser.companyId || '',
        // Convert single companyUnityId to array for multi-select
        companyUnityIds: selectedUser.companyUnityId ? [selectedUser.companyUnityId] : [],
        // Initialize with current company if exists, or empty array
        companiesUser: selectedUser.companyId ? [selectedUser.companyId] : [],
      });
    } else {
      setFormData({
        name: '',
        email: '',
        password: '',
        type: UserTypesEnum.USER,
        isActive: true,
        companyId: '',
        companyUnityIds: [],
        companiesUser: [],
      });
    }
  }, [selectedUser]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;

    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (checked: boolean) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      isActive: checked,
    }));
  };

  const handleCompanyUnityChange = (companyUnityIds: string[]) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      companyUnityIds,
    }));
  };

  const handleCompaniesUserChange = (companiesUser: string[]) => {
    if (isReadOnly) return;

    setFormData((prev) => {
      // If current company is not in the new list, clear it
      const newCompanyId = companiesUser.includes(prev.companyId || '') ? prev.companyId : '';

      return {
        ...prev,
        companiesUser,
        companyId: newCompanyId,
      };
    });
  };

  const handleCurrentCompanyChange = (companyId: string) => {
    if (isReadOnly) return;

    setFormData((prev) => {
      // Ensure the selected company is in the allowed companies list
      const companiesUser = prev.companiesUser || [];
      if (companyId && !companiesUser.includes(companyId)) {
        companiesUser.push(companyId);
      }

      return {
        ...prev,
        companyId,
        companiesUser,
      };
    });
  };

  // Get companies that user has access to for current company selection
  const availableCompanies = companies.filter((company) => formData.companiesUser?.includes(company._id || ''));

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Password validation functions (matching reset password screen)
  const hasMinLength = (formData.password || '').length >= 8;
  const hasNumbers = /\d/.test(formData.password || '');
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password || '');
  const hasUppercase = /[A-Z]/.test(formData.password || '');
  const hasLowercase = /[a-z]/.test(formData.password || '');
  const isPasswordValid = hasMinLength && hasNumbers && hasSpecialChar && hasUppercase && hasLowercase;

  const validatePassword = () => {
    // Updated to match reset password screen requirements
    return isPasswordValid;
  };

  const validateForm = () => {
    if (!formData.name?.trim()) {
      toast.error('O nome é obrigatório');
      return false;
    }

    if (!formData.email?.trim()) {
      toast.error('O email é obrigatório');
      return false;
    }

    if (!validateEmail(formData.email)) {
      toast.error('Email inválido');
      return false;
    }

    // Password validation only for new users or when password is provided
    if (!isEditing || formData.password) {
      if (!formData.password) {
        toast.error('A senha é obrigatória');
        return false;
      }

      if (!validatePassword()) {
        toast.error('A senha deve atender a todos os requisitos de segurança');
        return false;
      }
    }

    if (!formData.type) {
      toast.error('O tipo de usuário é obrigatório');
      return false;
    }

    // Validate that current company is in allowed companies list (if both are selected)
    if (formData.companyId && formData.companiesUser?.length && !formData.companiesUser.includes(formData.companyId)) {
      toast.error('A empresa atual deve estar na lista de empresas permitidas');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (isReadOnly) return;
    if (!validateForm()) return;

    setLoading(true);

    try {
      // Prepare the data for API
      const userData: IUser = {
        name: formData.name?.trim() || '',
        email: formData.email?.trim() || '',
        type: formData.type || UserTypesEnum.USER,
        isActive: formData.isActive ?? true,
        companyId: formData.companyId || '',
      };

      // For backward compatibility, set the first selected unity as companyUnityId
      if (formData.companyUnityIds && formData.companyUnityIds.length > 0) {
        userData.companyUnityId = formData.companyUnityIds[0];
      }

      // Only include password if it's provided (for creation or password change)
      if (formData.password) {
        userData.password = formData.password;
      }

      if (isEditing && selectedUser?._id) {
        await updateUser(selectedUser._id, userData);
        toast.success('Usuário atualizado com sucesso');
      } else {
        await createUser(userData);
        toast.success('Usuário criado com sucesso');
      }

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error('Error saving user:', error);
      toast.error(isEditing ? 'Erro ao atualizar usuário' : 'Erro ao criar usuário');
    } finally {
      setLoading(false);
    }
  };

  const getModalTitle = () => {
    switch (mode) {
      case 'view':
        return 'Visualizar Usuário';
      case 'edit':
        return 'Editar Usuário';
      default:
        return 'Novo Usuário';
    }
  };

  const getModalDescription = () => {
    switch (mode) {
      case 'view':
        return 'Visualize as informações do usuário.';
      case 'edit':
        return 'Edite as informações do usuário.';
      default:
        return 'Preencha os dados para cadastrar um novo usuário.';
    }
  };

  const getUserTypeLabel = (type: string) => {
    switch (type) {
      case UserTypesEnum.USER:
        return 'Usuário';
      case UserTypesEnum.CONSULTANT:
        return 'Consultor';
      case UserTypesEnum.COMPANY_ADMIN:
        return 'Administrador da Empresa';
      case UserTypesEnum.ADMIN:
        return 'Administrador';
      default:
        return 'Usuário';
    }
  };

  const getCompanyLabel = (companyId: string) => {
    const company = companies.find((c) => c._id === companyId);
    return company ? company.fantasyName || company.socialName || 'Nome não informado' : '';
  };

  if (!open) return null;

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getModalTitle()}</DialogTitle>
          <DialogDescription>{getModalDescription()}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <hr />

          {/* Basic User Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Informações Básicas</h3>

            <div>
              <Label htmlFor="name" className="text-right">
                Nome Completo {!isReadOnly && '*'}
              </Label>
              <Input
                id="name"
                name="name"
                value={formData.name || ''}
                onChange={handleChange}
                className="col-span-3 mt-1"
                placeholder={!isReadOnly ? 'Digite o nome completo do usuário' : ''}
                required={!isReadOnly}
                disabled={isReadOnly}
                readOnly={isReadOnly}
              />
            </div>

            <div>
              <Label htmlFor="email" className="text-right">
                Email {!isReadOnly && '*'}
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email || ''}
                  onChange={handleChange}
                  className={`col-span-3 mt-1 ${
                    formData.email && formData.email.length > 0 && !isReadOnly
                      ? validateEmail(formData.email)
                        ? 'border-green-500 focus:border-green-500'
                        : 'border-red-500 focus:border-red-500'
                      : ''
                  }`}
                  placeholder={!isReadOnly ? 'usuario@empresa.com' : ''}
                  required={!isReadOnly}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
                {formData.email && formData.email.length > 0 && !isReadOnly && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    {validateEmail(formData.email) ? (
                      <span className="text-green-500 text-sm">✓</span>
                    ) : (
                      <span className="text-red-500 text-sm">✗</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="password" className="text-right">
                {isEditing ? 'Nova Senha (deixe em branco para manter atual)' : 'Senha'}{' '}
                {!isEditing && !isReadOnly && '*'}
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password || ''}
                  onChange={handleChange}
                  onFocus={() => setIsPasswordFocused(true)}
                  onBlur={() => setIsPasswordFocused(false)}
                  className={`col-span-3 mt-1 pr-10 ${
                    formData.password && formData.password.length > 0 && !isReadOnly
                      ? isPasswordValid
                        ? 'border-green-500 focus:border-green-500'
                        : 'border-red-500 focus:border-red-500'
                      : ''
                  }`}
                  placeholder={!isReadOnly ? 'Digite uma senha segura' : ''}
                  required={!isEditing && !isReadOnly}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
                {!isReadOnly && (
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                  </button>
                )}
              </div>

              {/* Password Requirements - Show when focused and not read-only */}
              {isPasswordFocused && !isReadOnly && (
                <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-2 mt-2">
                  <div className="space-y-2">
                    <div
                      className={`flex items-center gap-2 text-sm ${hasMinLength ? 'text-green-600' : 'text-gray-500'}`}
                    >
                      {hasMinLength ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                      )}
                      <span>Mínimo de oito caracteres</span>
                    </div>

                    <div
                      className={`flex items-center gap-2 text-sm ${hasNumbers ? 'text-green-600' : 'text-gray-500'}`}
                    >
                      {hasNumbers ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                      )}
                      <span>Mínimo de um número</span>
                    </div>

                    <div
                      className={`flex items-center gap-2 text-sm ${
                        hasSpecialChar ? 'text-green-600' : 'text-gray-500'
                      }`}
                    >
                      {hasSpecialChar ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                      )}
                      <span>Mínimo de um caractere especial</span>
                    </div>

                    <div
                      className={`flex items-center gap-2 text-sm ${hasUppercase ? 'text-green-600' : 'text-gray-500'}`}
                    >
                      {hasUppercase ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                      )}
                      <span>Mínimo de uma letra maiúscula</span>
                    </div>

                    <div
                      className={`flex items-center gap-2 text-sm ${hasLowercase ? 'text-green-600' : 'text-gray-500'}`}
                    >
                      {hasLowercase ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                      )}
                      <span>Mínimo de uma letra minúscula</span>
                    </div>
                  </div>
                </div>
              )}

              {!isReadOnly && !isPasswordFocused && (
                <p className="text-xs text-gray-500 mt-1">
                  A senha deve ter pelo menos 8 caracteres, incluindo: 1 letra maiúscula, 1 minúscula, 1 número e 1
                  caractere especial
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="type" className="text-right">
                Tipo de Usuário {!isReadOnly && '*'}
              </Label>
              {isReadOnly ? (
                <Input value={getUserTypeLabel(formData.type || '')} className="mt-1" disabled={true} readOnly={true} />
              ) : (
                <Select value={formData.type || ''} onValueChange={(value) => handleSelectChange('type', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Selecione o tipo de usuário" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={UserTypesEnum.USER}>Usuário</SelectItem>
                    <SelectItem value={UserTypesEnum.CONSULTANT}>Consultor</SelectItem>
                    <SelectItem value={UserTypesEnum.COMPANY_ADMIN}>Administrador da Empresa</SelectItem>
                    <SelectItem value={UserTypesEnum.ADMIN}>Administrador</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>

          <hr className="mt-2" />

          {/* Company Access Management */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Acesso à Empresas</h3>

            <div>
              <Label htmlFor="companiesUser" className="text-right">
                Empresas Permitidas
              </Label>
              <div className="mt-1">
                <CompanyMultiSelect
                  value={formData.companiesUser || []}
                  onChange={handleCompaniesUserChange}
                  placeholder="Selecione as empresas que o usuário pode acessar..."
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>
              {!isReadOnly && (
                <p className="text-xs text-gray-500 mt-1">
                  Selecione todas as empresas às quais este usuário terá acesso
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="companyId" className="text-right">
                Empresa Atual
              </Label>
              {isReadOnly ? (
                <Input
                  value={getCompanyLabel(formData.companyId || '')}
                  className="mt-1"
                  disabled={true}
                  readOnly={true}
                />
              ) : (
                <Select value={formData.companyId || ''} onValueChange={handleCurrentCompanyChange}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Selecione a empresa atual do usuário" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCompanies.map((company) => (
                      <SelectItem key={company._id} value={company._id || ''}>
                        {company.fantasyName || company.socialName || 'Nome não informado'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {!isReadOnly && (
                <p className="text-xs text-gray-500 mt-1">
                  Empresa que o usuário está atualmente usando (deve estar na lista de empresas permitidas)
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="companyUnities" className="text-right">
                Unidades da Empresa
              </Label>
              <div className="mt-1">
                <CompanyUnityMultiSelect
                  value={formData.companyUnityIds || []}
                  onChange={handleCompanyUnityChange}
                  placeholder="Selecione as unidades da empresa..."
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>
              {!isReadOnly && (
                <p className="text-xs text-gray-500 mt-1">
                  Selecione as unidades da empresa às quais este usuário terá acesso
                </p>
              )}
            </div>
          </div>

          <hr className="mt-2" />

          <div className="flex items-center space-x-2">
            <Checkbox
              id="isActive"
              name="isActive"
              checked={formData.isActive ?? true}
              onCheckedChange={handleCheckboxChange}
              disabled={isReadOnly}
            />
            <Label
              htmlFor="isActive"
              className={`text-sm font-medium leading-none ${
                isReadOnly ? 'text-gray-500' : 'peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
              }`}
            >
              Usuário Ativo
            </Label>
          </div>

          <hr className="mt-2 mb-2" />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={loading}>
            {isViewing ? 'Fechar' : 'Cancelar'}
          </Button>
          {!isViewing && (
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-teal-600 hover:bg-teal-700 text-white hover:text-white"
            >
              {loading ? 'Salvando...' : isEditing ? 'Salvar' : 'Criar'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
