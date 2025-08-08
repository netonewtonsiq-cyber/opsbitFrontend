import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { useCompaniesStore } from '@/store/admin/companiesStore';
import { ICompany } from '@/types/Company';
import { Loader2Icon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface CompanyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCompany: ICompany | null;
  mode?: 'create' | 'edit' | 'view';
  onSuccess: () => void;
}

interface ViaCEPResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
  erro?: boolean;
}

export default function CompanyModal({
  open,
  onOpenChange,
  selectedCompany,
  mode = 'create',
  onSuccess,
}: CompanyModalProps) {
  const { createCompany, updateCompany } = useCompaniesStore();
  const [loading, setLoading] = useState(false);
  const [cepLoading, setCepLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<ICompany>>({
    cnpj: '',
    socialName: '',
    fantasyName: '',
    billingEmail: '',
    address: {
      zipCode: '',
      street: '',
      number: '',
      neighborhood: '',
      complement: '',
      city: '',
      state: '',
      country: 'Brasil',
    },
    isActive: true,
  });

  const isEditing = !!selectedCompany?._id;
  const isViewing = mode === 'view';
  const isReadOnly = isViewing;

  useEffect(() => {
    if (selectedCompany) {
      setFormData({
        cnpj: selectedCompany.cnpj ? formatCNPJ(selectedCompany.cnpj) : '',
        socialName: selectedCompany.socialName || '',
        fantasyName: selectedCompany.fantasyName || '',
        billingEmail: selectedCompany.billingEmail || '',
        address: {
          zipCode: selectedCompany.address?.zipCode ? formatZipCode(selectedCompany.address.zipCode) : '',
          street: selectedCompany.address?.street || '',
          number: selectedCompany.address?.number || '',
          neighborhood: selectedCompany.address?.neighborhood || '',
          complement: selectedCompany.address?.complement || '',
          city: selectedCompany.address?.city || '',
          state: selectedCompany.address?.state || '',
          country: selectedCompany.address?.country || 'Brasil',
        },
        isActive: selectedCompany.isActive ?? true,
      });
    } else {
      setFormData({
        cnpj: '',
        socialName: '',
        fantasyName: '',
        billingEmail: '',
        address: {
          zipCode: '',
          street: '',
          number: '',
          neighborhood: '',
          complement: '',
          city: '',
          state: '',
          country: 'Brasil',
        },
        isActive: true,
      });
    }
  }, [selectedCompany]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;

    const { name, value } = e.target;

    setFormData((prev: Partial<ICompany>) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;

    const { name, value } = e.target;

    setFormData((prev: Partial<ICompany>) => ({
      ...prev,
      address: {
        ...prev.address,
        [name]: value,
      },
    }));
  };

  const handleCheckboxChange = (checked: boolean) => {
    if (isReadOnly) return;

    setFormData((prev: Partial<ICompany>) => ({
      ...prev,
      isActive: checked,
    }));
  };

  const formatCNPJ = (value: string) => {
    // Remove all non-numeric characters
    const numbers = value.replace(/\D/g, '');

    // Limit to 14 digits
    const limitedNumbers = numbers.substring(0, 14);

    // Apply CNPJ mask progressively: XX.XXX.XXX/XXXX-XX
    if (limitedNumbers.length <= 2) {
      return limitedNumbers;
    } else if (limitedNumbers.length <= 5) {
      return limitedNumbers.replace(/(\d{2})(\d{0,3})/, '$1.$2');
    } else if (limitedNumbers.length <= 8) {
      return limitedNumbers.replace(/(\d{2})(\d{3})(\d{0,3})/, '$1.$2.$3');
    } else if (limitedNumbers.length <= 12) {
      return limitedNumbers.replace(/(\d{2})(\d{3})(\d{3})(\d{0,4})/, '$1.$2.$3/$4');
    } else {
      return limitedNumbers.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{0,2})/, '$1.$2.$3/$4-$5');
    }
  };

  const formatZipCode = (value: string) => {
    // Remove all non-numeric characters
    const numbers = value.replace(/\D/g, '');

    // Limit to 8 digits and apply CEP mask: XXXXX-XXX
    const limitedNumbers = numbers.substring(0, 8);

    if (limitedNumbers.length <= 5) {
      return limitedNumbers;
    } else {
      return limitedNumbers.replace(/(\d{5})(\d{0,3})/, '$1-$2');
    }
  };

  const fetchAddressByCEP = async (cep: string) => {
    const cleanCEP = cep.replace(/\D/g, '');

    if (cleanCEP.length !== 8) {
      return;
    }

    setCepLoading(true);

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`);
      const data: ViaCEPResponse = await response.json();

      if (data.erro) {
        toast.error('CEP não encontrado');
        return;
      }

      // Update address fields with fetched data
      setFormData((prev: Partial<ICompany>) => ({
        ...prev,
        address: {
          ...prev.address,
          street: data.logradouro || prev.address?.street || '',
          neighborhood: data.bairro || prev.address?.neighborhood || '',
          city: data.localidade || prev.address?.city || '',
          state: data.uf || prev.address?.state || '',
          complement: data.complemento || prev.address?.complement || '',
        },
      }));

      if (data.logradouro) {
        toast.success('Endereço encontrado e preenchido automaticamente');
      }
    } catch (error) {
      console.error('Error fetching CEP:', error);
      toast.error('Erro ao buscar CEP. Verifique sua conexão e tente novamente.');
    } finally {
      setCepLoading(false);
    }
  };

  const handleCNPJChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;

    const formattedValue = formatCNPJ(e.target.value);
    setFormData((prev: Partial<ICompany>) => ({
      ...prev,
      cnpj: formattedValue,
    }));
  };

  const handleZipCodeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;

    const formattedValue = formatZipCode(e.target.value);
    const cleanCEP = formattedValue.replace(/\D/g, '');

    setFormData((prev: Partial<ICompany>) => ({
      ...prev,
      address: {
        ...prev.address,
        zipCode: formattedValue,
      },
    }));

    // Auto-fetch address when CEP is complete (8 digits)
    if (cleanCEP.length === 8 && !cepLoading) {
      await fetchAddressByCEP(formattedValue);
    }
  };

  const validateCNPJ = (cnpj: string) => {
    const numbers = cnpj.replace(/\D/g, '');

    if (numbers.length !== 14) return false;

    // Basic CNPJ validation algorithm
    if (/^(\d)\1{13}$/.test(numbers)) return false; // All same digits

    // Calculate first check digit
    let sum = 0;
    let weight = 5;
    for (let i = 0; i < 12; i++) {
      sum += parseInt(numbers[i]) * weight;
      weight = weight === 2 ? 9 : weight - 1;
    }
    const checkDigit1 = sum % 11 < 2 ? 0 : 11 - (sum % 11);

    // Calculate second check digit
    sum = 0;
    weight = 6;
    for (let i = 0; i < 13; i++) {
      sum += parseInt(numbers[i]) * weight;
      weight = weight === 2 ? 9 : weight - 1;
    }
    const checkDigit2 = sum % 11 < 2 ? 0 : 11 - (sum % 11);

    return parseInt(numbers[12]) === checkDigit1 && parseInt(numbers[13]) === checkDigit2;
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    if (!formData.socialName?.trim()) {
      toast.error('A razão social é obrigatória');
      return false;
    }

    if (formData.cnpj) {
      const numbersOnly = formData.cnpj.replace(/\D/g, '');
      if (numbersOnly.length > 0 && numbersOnly.length !== 14) {
        toast.error('CNPJ deve ter 14 dígitos');
        return false;
      }
      if (numbersOnly.length === 14 && !validateCNPJ(formData.cnpj)) {
        toast.error('CNPJ inválido');
        return false;
      }
    }

    if (formData.billingEmail && !validateEmail(formData.billingEmail)) {
      toast.error('Email de faturamento inválido');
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
      const companyData: ICompany = {
        cnpj: formData.cnpj?.replace(/\D/g, '') || '', // Remove formatting for API
        socialName: formData.socialName?.trim() || '',
        fantasyName: formData.fantasyName?.trim() || '',
        billingEmail: formData.billingEmail?.trim() || '',
        address: {
          zipCode: formData.address?.zipCode?.replace(/\D/g, '') || '', // Remove formatting for API
          street: formData.address?.street?.trim() || '',
          number: formData.address?.number?.trim() || '',
          neighborhood: formData.address?.neighborhood?.trim() || '',
          complement: formData.address?.complement?.trim() || '',
          city: formData.address?.city?.trim() || '',
          state: formData.address?.state?.trim() || '',
          country: formData.address?.country?.trim() || '',
        },
        isActive: formData.isActive ?? true,
      };

      if (!companyData?.cnpj || !validateCNPJ(companyData.cnpj)) {
        toast.error('CNPJ inválido');
        return;
      } else if (!companyData?.socialName) {
        toast.error('A razão social é obrigatória');
        return;
      } else if (!companyData?.fantasyName) {
        toast.error('O nome fantasia é obrigatório');
        return;
      }

      if (isEditing && selectedCompany?._id) {
        await updateCompany(selectedCompany._id, companyData);
        toast.success('Empresa atualizada com sucesso');
      } else {
        await createCompany(companyData);
        toast.success('Empresa criada com sucesso');
      }

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error('Error saving company:', error);
      toast.error(isEditing ? 'Erro ao atualizar empresa' : 'Erro ao criar empresa');
    } finally {
      setLoading(false);
    }
  };

  const getModalTitle = () => {
    switch (mode) {
      case 'view':
        return 'Visualizar Empresa';
      case 'edit':
        return 'Editar Empresa';
      default:
        return 'Nova Empresa';
    }
  };

  const getModalDescription = () => {
    switch (mode) {
      case 'view':
        return 'Visualize as informações da empresa.';
      case 'edit':
        return 'Edite as informações da empresa.';
      default:
        return 'Preencha os dados para cadastrar uma nova empresa.';
    }
  };

  if (!open) return null;

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getModalTitle()}</DialogTitle>
          <DialogDescription>{getModalDescription()}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <hr />

          {/* Basic Company Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Informações Básicas</h3>

            <div>
              <Label htmlFor="socialName" className="text-right">
                Razão Social {!isReadOnly && '*'}
              </Label>
              <Input
                id="socialName"
                name="socialName"
                value={formData.socialName || ''}
                onChange={handleChange}
                className="col-span-3 mt-1"
                placeholder={!isReadOnly ? 'Digite a razão social da empresa' : ''}
                required={!isReadOnly}
                disabled={isReadOnly}
                readOnly={isReadOnly}
              />
            </div>

            <div>
              <Label htmlFor="fantasyName" className="text-right">
                Nome Fantasia
              </Label>
              <Input
                id="fantasyName"
                name="fantasyName"
                value={formData.fantasyName || ''}
                onChange={handleChange}
                className="col-span-3 mt-1"
                placeholder={!isReadOnly ? 'Digite o nome fantasia da empresa (opcional)' : ''}
                disabled={isReadOnly}
                readOnly={isReadOnly}
              />
            </div>

            <div>
              <Label htmlFor="cnpj" className="text-right">
                CNPJ
              </Label>
              <div className="relative">
                <Input
                  id="cnpj"
                  name="cnpj"
                  value={formData.cnpj || ''}
                  onChange={handleCNPJChange}
                  className={`col-span-3 mt-1 ${
                    formData.cnpj && formData.cnpj.replace(/\D/g, '').length === 14 && !isReadOnly
                      ? validateCNPJ(formData.cnpj)
                        ? 'border-green-500 focus:border-green-500'
                        : 'border-red-500 focus:border-red-500'
                      : ''
                  }`}
                  placeholder={!isReadOnly ? '00.000.000/0000-00' : ''}
                  maxLength={18}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
                {formData.cnpj && formData.cnpj.replace(/\D/g, '').length === 14 && !isReadOnly && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    {validateCNPJ(formData.cnpj) ? (
                      <span className="text-green-500 text-sm">✓</span>
                    ) : (
                      <span className="text-red-500 text-sm">✗</span>
                    )}
                  </div>
                )}
              </div>
              {formData.cnpj &&
                formData.cnpj.replace(/\D/g, '').length > 0 &&
                formData.cnpj.replace(/\D/g, '').length < 14 &&
                !isReadOnly && (
                  <p className="text-xs text-gray-500 mt-1">
                    Digite {14 - formData.cnpj.replace(/\D/g, '').length} dígitos restantes
                  </p>
                )}
            </div>

            <div>
              <Label htmlFor="billingEmail" className="text-right">
                Email de Faturamento
              </Label>
              <div className="relative">
                <Input
                  id="billingEmail"
                  name="billingEmail"
                  type="email"
                  value={formData.billingEmail || ''}
                  onChange={handleChange}
                  className={`col-span-3 mt-1 ${
                    formData.billingEmail && formData.billingEmail.length > 0 && !isReadOnly
                      ? validateEmail(formData.billingEmail)
                        ? 'border-green-500 focus:border-green-500'
                        : 'border-red-500 focus:border-red-500'
                      : ''
                  }`}
                  placeholder={!isReadOnly ? 'email@empresa.com' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
                {formData.billingEmail && formData.billingEmail.length > 0 && !isReadOnly && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    {validateEmail(formData.billingEmail) ? (
                      <span className="text-green-500 text-sm">✓</span>
                    ) : (
                      <span className="text-red-500 text-sm">✗</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <hr className="mt-2" />

          {/* Address Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Endereço</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="zipCode" className="text-right">
                  CEP
                </Label>
                <div className="relative">
                  <Input
                    id="zipCode"
                    name="zipCode"
                    value={formData.address?.zipCode || ''}
                    onChange={handleZipCodeChange}
                    className="mt-1"
                    placeholder={!isReadOnly ? '00000-000' : ''}
                    maxLength={9}
                    disabled={isReadOnly}
                    readOnly={isReadOnly}
                  />
                  {cepLoading && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <Loader2Icon className="h-4 w-4 animate-spin text-gray-400" />
                    </div>
                  )}
                </div>
                {!isReadOnly && (
                  <p className="text-xs text-gray-500 mt-1">
                    O endereço será preenchido automaticamente após inserir um CEP válido
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="state" className="text-right">
                  Estado
                </Label>
                <Input
                  id="state"
                  name="state"
                  value={formData.address?.state || ''}
                  onChange={handleAddressChange}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'São Paulo' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="street" className="text-right">
                  Logradouro
                </Label>
                <Input
                  id="street"
                  name="street"
                  value={formData.address?.street || ''}
                  onChange={handleAddressChange}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'Rua, Avenida, etc.' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>

              <div>
                <Label htmlFor="number" className="text-right">
                  Número
                </Label>
                <Input
                  id="number"
                  name="number"
                  value={formData.address?.number || ''}
                  onChange={handleAddressChange}
                  className="mt-1"
                  placeholder={!isReadOnly ? '123' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="neighborhood" className="text-right">
                  Bairro
                </Label>
                <Input
                  id="neighborhood"
                  name="neighborhood"
                  value={formData.address?.neighborhood || ''}
                  onChange={handleAddressChange}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'Centro' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>

              <div>
                <Label htmlFor="city" className="text-right">
                  Cidade
                </Label>
                <Input
                  id="city"
                  name="city"
                  value={formData.address?.city || ''}
                  onChange={handleAddressChange}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'São Paulo' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="complement" className="text-right">
                  Complemento
                </Label>
                <Input
                  id="complement"
                  name="complement"
                  value={formData.address?.complement || ''}
                  onChange={handleAddressChange}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'Apartamento, Sala, etc. (opcional)' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>

              <div>
                <Label htmlFor="country" className="text-right">
                  País
                </Label>
                <Input
                  id="country"
                  name="country"
                  value={formData.address?.country || ''}
                  onChange={handleAddressChange}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'Brasil' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>
            </div>
          </div>

          <hr className="mt-2 mb-2" />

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
              Empresa Ativa
            </Label>
          </div>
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
