import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FunctionSelect } from '@/components/ui/function-select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SectorSelect } from '@/components/ui/sector-select';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useEmployeesStore } from '@/store/employees/employees.store';
import { useFunctionsStore } from '@/store/employees/functions.store';
import { useSectorsStore } from '@/store/employees/sectors.store';
import { useUserStore } from '@/store/userStore';
import {
  EmployeeSchoolingEnum,
  EmployeeSkillLevel,
  EmployeeSkillLevelEnum,
  EmployeeStatusEnum,
  IEmployee,
} from '@/types/Employee';
import { FileIcon, Loader2Icon, PlusIcon, UploadIcon, XIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface EmployeeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedEmployee?: IEmployee | null;
  mode?: 'create' | 'edit' | 'view';
  onSuccess: () => void;
}

// Interface for professional skills array
interface ProfessionalSkill {
  name: string;
  description: string;
  level: string;
  yearsOfExperience: number;
  file?: string;
  fileName?: string;
}

// Interface for professional experience array
interface ProfessionalExperience {
  company: string;
  position: string;
  startDate?: Date;
  endDate?: Date;
  description: string;
  file?: string;
  fileName?: string;
}

export default function EmployeeModal({
  open,
  onOpenChange,
  selectedEmployee,
  mode = 'create',
  onSuccess,
}: EmployeeModalProps) {
  const { createEmployee, updateEmployee } = useEmployeesStore();
  const { user } = useUserStore();
  const { fetchSectors } = useSectorsStore();
  const { fetchFunctions } = useFunctionsStore();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [professionalSkills, setProfessionalSkills] = useState<ProfessionalSkill[]>([
    {
      name: '',
      description: '',
      level: '',
      yearsOfExperience: 0,
      file: '',
      fileName: '',
    },
  ]);
  const [professionalExperiences, setProfessionalExperiences] = useState<ProfessionalExperience[]>([
    {
      company: '',
      position: '',
      startDate: undefined,
      endDate: undefined,
      description: '',
      file: '',
      fileName: '',
    },
  ]);
  const [curriculumFiles, setCurriculumFiles] = useState<{ file: string; fileName: string }[]>([]);
  const [schoolingFileName, setSchoolingFileName] = useState('');
  const [formData, setFormData] = useState<Partial<IEmployee>>({
    personalData: {
      name: '',
      cpf: '',
      rg: '',
      cnh: '',
      birthDate: undefined,
      address: {
        zipCode: '',
        street: '',
        number: '',
        neighborhood: '',
        complement: '',
      },
      phone: '',
      email: '',
    },
    employeeData: {
      sectorId: '',
      functionId: '',
      admissionDate: undefined,
      departureDate: undefined,
      corporateEmail: '',
      corporatePhone: '',
      status: EmployeeStatusEnum.ATIVO,
    },
    curriculum: {
      schooling: {
        type: EmployeeSchoolingEnum.NAO_INFORMADO,
        course: '',
        institution: '',
        completionDate: undefined,
        file: '',
      },
      professionalExperience: [
        {
          company: '',
          position: '',
          startDate: undefined,
          endDate: undefined,
          description: '',
          file: '',
        },
      ],
      professionalSkills: [
        {
          name: '',
          description: '',
          level: undefined,
          yearsOfExperience: 0,
          file: '',
        },
      ],
      otherFiles: [],
    },
    isActive: true,
  });

  const isEditing = !!selectedEmployee?._id;
  const isViewing = mode === 'view';
  const isReadOnly = isViewing;

  // File upload helper function
  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  useEffect(() => {
    // Fetch sectors and functions data when modal opens
    fetchSectors().catch(console.error);
    fetchFunctions().catch(console.error);

    if (selectedEmployee?._id) {
      // Helper function to extract ID from string or object
      const extractId = (value: string | ISector | IFunction | undefined): string => {
        if (!value) return '';
        if (typeof value === 'string') return value;
        return value._id || '';
      };

      setFormData({
        personalData: {
          name: selectedEmployee.personalData?.name || '',
          cpf: selectedEmployee.personalData?.cpf || '',
          rg: selectedEmployee.personalData?.rg || '',
          cnh: selectedEmployee.personalData?.cnh || '',
          birthDate: selectedEmployee.personalData?.birthDate
            ? new Date(selectedEmployee.personalData.birthDate)
            : undefined,
          address: {
            zipCode: selectedEmployee.personalData?.address?.zipCode || '',
            street: selectedEmployee.personalData?.address?.street || '',
            number: selectedEmployee.personalData?.address?.number || '',
            neighborhood: selectedEmployee.personalData?.address?.neighborhood || '',
            complement: selectedEmployee.personalData?.address?.complement || '',
          },
          phone: selectedEmployee.personalData?.phone || '',
          email: selectedEmployee.personalData?.email || '',
        },
        employeeData: {
          sectorId: extractId(selectedEmployee.employeeData?.sectorId),
          functionId: extractId(selectedEmployee.employeeData?.functionId),
          admissionDate: selectedEmployee.employeeData?.admissionDate
            ? new Date(selectedEmployee.employeeData.admissionDate)
            : undefined,
          departureDate: selectedEmployee.employeeData?.departureDate
            ? new Date(selectedEmployee.employeeData.departureDate)
            : undefined,
          corporateEmail: selectedEmployee.employeeData?.corporateEmail || '',
          corporatePhone: selectedEmployee.employeeData?.corporatePhone || '',
          status: selectedEmployee.employeeData?.status || EmployeeStatusEnum.ATIVO,
        },
        curriculum: {
          schooling: {
            type: selectedEmployee.curriculum?.schooling?.type || EmployeeSchoolingEnum.NAO_INFORMADO,
            course: selectedEmployee.curriculum?.schooling?.course || '',
            institution: selectedEmployee.curriculum?.schooling?.institution || '',
            completionDate: selectedEmployee.curriculum?.schooling?.completionDate
              ? new Date(selectedEmployee.curriculum.schooling.completionDate)
              : undefined,
            file: selectedEmployee.curriculum?.schooling?.file || '',
          },
          professionalExperience: [
            {
              company: selectedEmployee.curriculum?.professionalExperience?.[0]?.company || '',
              position: selectedEmployee.curriculum?.professionalExperience?.[0]?.position || '',
              startDate: selectedEmployee.curriculum?.professionalExperience?.[0]?.startDate
                ? new Date(selectedEmployee.curriculum.professionalExperience[0].startDate)
                : undefined,
              endDate: selectedEmployee.curriculum?.professionalExperience?.[0]?.endDate
                ? new Date(selectedEmployee.curriculum.professionalExperience[0].endDate)
                : undefined,
              description: selectedEmployee.curriculum?.professionalExperience?.[0]?.description || '',
              file: selectedEmployee.curriculum?.professionalExperience?.[0]?.file || '',
            },
          ],
          professionalSkills: [
            {
              name: selectedEmployee.curriculum?.professionalSkills?.[0]?.name || '',
              description: selectedEmployee.curriculum?.professionalSkills?.[0]?.description || '',
              level: selectedEmployee.curriculum?.professionalSkills?.[0]?.level || undefined,
              yearsOfExperience: selectedEmployee.curriculum?.professionalSkills?.[0]?.yearsOfExperience || 0,
              file: selectedEmployee.curriculum?.professionalSkills?.[0]?.file || '',
            },
          ],
          otherFiles: selectedEmployee.curriculum?.otherFiles || [],
        },
        isActive: selectedEmployee.isActive ?? true,
      });

      // Initialize professional experiences from selected employee or default
      if (
        selectedEmployee.curriculum?.professionalExperience &&
        selectedEmployee.curriculum.professionalExperience.length > 0
      ) {
        setProfessionalExperiences(
          selectedEmployee.curriculum.professionalExperience.map((exp) => ({
            company: exp.company || '',
            position: exp.position || '',
            startDate: exp.startDate ? new Date(exp.startDate) : undefined,
            endDate: exp.endDate ? new Date(exp.endDate) : undefined,
            description: exp.description || '',
            file: exp.file || '',
            fileName: getFileName(exp.file || '', 'experiencia.pdf'),
          })),
        );
      } else {
        setProfessionalExperiences([
          {
            company: '',
            position: '',
            startDate: undefined,
            endDate: undefined,
            description: '',
            file: '',
            fileName: '',
          },
        ]);
      }

      // Initialize professional skills from selected employee or default
      if (
        selectedEmployee.curriculum?.professionalSkills &&
        selectedEmployee.curriculum.professionalSkills.length > 0
      ) {
        setProfessionalSkills(
          selectedEmployee.curriculum.professionalSkills.map((skill) => ({
            name: skill.name || '',
            description: skill.description || '',
            level: skill.level || '',
            yearsOfExperience: skill.yearsOfExperience || 0,
            file: skill.file || '',
            fileName: getFileName(skill.file || '', 'certificado.pdf'),
          })),
        );
      } else {
        setProfessionalSkills([
          {
            name: '',
            description: '',
            level: '',
            yearsOfExperience: 0,
            file: '',
            fileName: '',
          },
        ]);
      }

      // Initialize curriculum files - convert from string array to object array for backward compatibility
      setCurriculumFiles(
        (selectedEmployee.curriculum?.otherFiles || []).map((file, index) => ({
          file,
          fileName: getFileName(file, `documento-${index + 1}.pdf`),
        })),
      );

      // Initialize schooling filename
      if (selectedEmployee.curriculum?.schooling?.file) {
        setSchoolingFileName(getFileName(selectedEmployee.curriculum.schooling.file, 'diploma.pdf'));
      }
    } else {
      setFormData({
        personalData: {
          name: '',
          cpf: '',
          rg: '',
          cnh: '',
          birthDate: undefined,
          address: {
            zipCode: '',
            street: '',
            number: '',
            neighborhood: '',
            complement: '',
          },
          phone: '',
          email: '',
        },
        employeeData: {
          sectorId: '',
          functionId: '',
          admissionDate: undefined,
          departureDate: undefined,
          corporateEmail: '',
          corporatePhone: '',
          status: EmployeeStatusEnum.ATIVO,
        },
        curriculum: {
          schooling: {
            type: EmployeeSchoolingEnum.NAO_INFORMADO,
            course: '',
            institution: '',
            completionDate: undefined,
            file: '',
          },
          professionalExperience: [
            {
              company: '',
              position: '',
              startDate: undefined,
              endDate: undefined,
              description: '',
              file: '',
            },
          ],
          professionalSkills: [
            {
              name: '',
              description: '',
              level: undefined,
              yearsOfExperience: 0,
              file: '',
            },
          ],
          otherFiles: [],
        },
        isActive: true,
      });

      // Reset professional experiences to default
      setProfessionalExperiences([
        {
          company: '',
          position: '',
          startDate: undefined,
          endDate: undefined,
          description: '',
          file: '',
          fileName: '',
        },
      ]);

      // Reset professional skills to default
      setProfessionalSkills([
        {
          name: '',
          description: '',
          level: '',
          yearsOfExperience: 0,
          file: '',
          fileName: '',
        },
      ]);

      // Reset curriculum files
      setCurriculumFiles([]);
      setSchoolingFileName('');
    }
    // Reset to first tab when modal opens/closes or employee changes
    setActiveTab('personal');
  }, [selectedEmployee, user, open]);

  const formatCPF = (value: string) => {
    // Remove all non-numeric characters
    const cleanValue = value.replace(/\D/g, '');

    // Apply CPF mask (000.000.000-00)
    if (cleanValue.length <= 11) {
      return cleanValue
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})/, '$1-$2');
    }

    return cleanValue.slice(0, 11).replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const formatCNH = (value: string) => {
    // Remove all non-numeric characters
    const cleanValue = value.replace(/\D/g, '');

    // Limit to 11 digits for CNH
    if (cleanValue.length <= 11) {
      return cleanValue;
    }

    return cleanValue.slice(0, 11);
  };

  const formatPhone = (value: string) => {
    // Remove all non-numeric characters
    const cleanValue = value.replace(/\D/g, '');

    // Apply phone mask
    if (cleanValue.length <= 10) {
      // Landline format: (00) 0000-0000
      return cleanValue.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2');
    } else if (cleanValue.length === 11) {
      // Mobile format: (00) 00000-0000
      return cleanValue.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }

    // Limit to 11 digits and apply mobile format
    return cleanValue.slice(0, 11).replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  };

  const formatZipCode = (value: string) => {
    // Remove all non-numeric characters
    const cleanValue = value.replace(/\D/g, '');

    // Apply CEP mask (00000-000)
    if (cleanValue.length <= 8) {
      return cleanValue.replace(/(\d{5})(\d)/, '$1-$2');
    }

    return cleanValue.slice(0, 8).replace(/(\d{5})(\d{3})/, '$1-$2');
  };

  const fetchAddressByCEP = async (cep: string) => {
    try {
      // Remove mask from CEP
      const cleanCEP = cep.replace(/\D/g, '');

      // Validate CEP length
      if (cleanCEP.length !== 8) {
        return;
      }

      const response = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`);
      const data = await response.json();

      if (data.erro) {
        toast.error('CEP não encontrado');
        return;
      }

      // Update address fields with API data
      setFormData((prev) => ({
        ...prev,
        personalData: {
          ...prev.personalData,
          address: {
            ...prev.personalData?.address,
            zipCode: formatZipCode(cleanCEP),
            street: data.logradouro || '',
            neighborhood: data.bairro || '',
            // Keep existing number and complement
            number: prev.personalData?.address?.number || '',
            complement: prev.personalData?.address?.complement || '',
          },
        },
      }));

      if (data.logradouro) {
        toast.success('Endereço preenchido automaticamente');
      }
    } catch (error) {
      console.error('Error fetching address:', error);
      toast.error('Erro ao buscar CEP');
    }
  };

  const handlePersonalDataChange = (field: string, value: string | Date | undefined) => {
    if (isReadOnly) return;

    let processedValue = value;

    // Apply masks based on field type
    if (typeof value === 'string') {
      if (field === 'cpf') {
        processedValue = formatCPF(value);
      } else if (field === 'cnh') {
        processedValue = formatCNH(value);
      } else if (field === 'phone') {
        processedValue = formatPhone(value);
      }
    }

    setFormData((prev) => ({
      ...prev,
      personalData: {
        ...prev.personalData,
        [field]: processedValue,
      },
    }));
  };

  const handleAddressChange = async (field: string, value: string) => {
    if (isReadOnly) return;

    let processedValue = value;

    // Apply CEP mask if the field is zipCode
    if (field === 'zipCode') {
      processedValue = formatZipCode(value);

      // Fetch address data when CEP is complete (8 digits)
      const cleanCEP = value.replace(/\D/g, '');
      if (cleanCEP.length === 8) {
        await fetchAddressByCEP(processedValue);
        return; // Return early as fetchAddressByCEP will update the entire address
      }
    }

    setFormData((prev) => ({
      ...prev,
      personalData: {
        ...prev.personalData,
        address: {
          ...prev.personalData?.address,
          [field]: processedValue,
        },
      },
    }));
  };

  const handleEmployeeDataChange = (field: string, value: string | Date | undefined) => {
    if (isReadOnly) return;

    let processedValue = value;

    // Apply phone mask for corporate phone
    if (field === 'corporatePhone' && typeof value === 'string') {
      processedValue = formatPhone(value);
    }

    setFormData((prev) => ({
      ...prev,
      employeeData: {
        ...prev.employeeData,
        [field]: processedValue,
      },
    }));
  };

  const handleSchoolingChange = (field: string, value: string | Date | undefined) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      curriculum: {
        ...prev.curriculum,
        schooling: {
          ...prev.curriculum?.schooling,
          [field]: value,
        },
      },
    }));
  };

  // Professional Experience Array Handlers
  const handleProfessionalExperienceChange = (
    index: number,
    field: keyof ProfessionalExperience,
    value: string | Date | undefined,
  ) => {
    if (isReadOnly) return;

    setProfessionalExperiences((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [field]: value,
      };
      return updated;
    });
  };

  const addProfessionalExperience = () => {
    if (isReadOnly) return;

    setProfessionalExperiences((prev) => [
      ...prev,
      {
        company: '',
        position: '',
        startDate: undefined,
        endDate: undefined,
        description: '',
        file: '',
        fileName: '',
      },
    ]);
  };

  const removeProfessionalExperience = (index: number) => {
    if (isReadOnly) return;

    setProfessionalExperiences((prev) => {
      if (prev.length <= 1) return prev; // Keep at least one experience
      return prev.filter((_, i) => i !== index);
    });
  };

  // Professional Skills Array Handlers
  const handleProfessionalSkillChange = (index: number, field: keyof ProfessionalSkill, value: string | number) => {
    if (isReadOnly) return;

    setProfessionalSkills((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [field]: value,
      };
      return updated;
    });
  };

  const addProfessionalSkill = () => {
    if (isReadOnly) return;

    setProfessionalSkills((prev) => [
      ...prev,
      {
        name: '',
        description: '',
        level: '',
        yearsOfExperience: 0,
        file: '',
        fileName: '',
      },
    ]);
  };

  const removeProfessionalSkill = (index: number) => {
    if (isReadOnly) return;

    setProfessionalSkills((prev) => {
      if (prev.length <= 1) return prev; // Keep at least one skill
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleCheckboxChange = (checked: boolean) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      isActive: checked,
    }));
  };

  const validateForm = () => {
    if (!formData.personalData?.name?.trim()) {
      toast.error('O nome é obrigatório');
      return false;
    }

    return true;
  };

  // File upload handlers
  const handleSchoolingFileUpload = async (file: File) => {
    if (isReadOnly) return;

    try {
      const base64 = await convertFileToBase64(file);
      setFormData((prev) => ({
        ...prev,
        curriculum: {
          ...prev.curriculum,
          schooling: {
            ...prev.curriculum?.schooling,
            file: base64,
          },
        },
      }));
      setSchoolingFileName(file.name);
      toast.success('Documento de escolaridade carregado com sucesso');
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Erro ao carregar documento');
    }
  };

  const handleExperienceFileUpload = async (index: number, file: File) => {
    if (isReadOnly) return;

    try {
      const base64 = await convertFileToBase64(file);
      setProfessionalExperiences((prev) => {
        const updated = [...prev];
        updated[index] = {
          ...updated[index],
          file: base64,
          fileName: file.name,
        };
        return updated;
      });
      toast.success('Arquivo de experiência carregado com sucesso');
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Erro ao carregar arquivo');
    }
  };

  const handleSkillFileUpload = async (index: number, file: File) => {
    if (isReadOnly) return;

    try {
      const base64 = await convertFileToBase64(file);
      setProfessionalSkills((prev) => {
        const updated = [...prev];
        updated[index] = {
          ...updated[index],
          file: base64,
          fileName: file.name,
        };
        return updated;
      });
      toast.success('Arquivo de habilidade carregado com sucesso');
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Erro ao carregar arquivo');
    }
  };

  const handleCurriculumFileUpload = async (file: File) => {
    if (isReadOnly) return;

    try {
      const base64 = await convertFileToBase64(file);
      setCurriculumFiles((prev) => [...prev, { file: base64, fileName: file.name }]);
      toast.success('Documento de currículo carregado com sucesso');
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Erro ao carregar documento');
    }
  };

  const removeCurriculumFile = (index: number) => {
    if (isReadOnly) return;
    setCurriculumFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExperienceFile = (index: number) => {
    if (isReadOnly) return;
    setProfessionalExperiences((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        file: '',
        fileName: '',
      };
      return updated;
    });
  };

  const removeSkillFile = (index: number) => {
    if (isReadOnly) return;
    setProfessionalSkills((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        file: '',
        fileName: '',
      };
      return updated;
    });
  };

  const removeSchoolingFile = () => {
    if (isReadOnly) return;
    setFormData((prev) => ({
      ...prev,
      curriculum: {
        ...prev.curriculum,
        schooling: {
          ...prev.curriculum?.schooling,
          file: '',
        },
      },
    }));
    setSchoolingFileName('');
  };

  // Helper function to check if a file is an external link or base64
  const isExternalLink = (file: string) => {
    return file.startsWith('http://') || file.startsWith('https://');
  };

  // Helper function to get file name from path or base64
  const getFileName = (file: string, fallback: string = 'arquivo') => {
    if (isExternalLink(file)) {
      const parts = file.split('/');
      return parts[parts.length - 1] || fallback;
    }
    return fallback;
  };

  const handleSubmit = async () => {
    if (isReadOnly) return;
    if (!validateForm()) return;

    setLoading(true);

    try {
      const employeeData: IEmployee = {
        personalData: formData.personalData,
        employeeData: formData.employeeData,
        curriculum: {
          ...formData.curriculum,
          // Send only the first experience to maintain compatibility with the current type structure
          professionalExperience:
            professionalExperiences.length > 0
              ? [
                  {
                    company: professionalExperiences[0].company,
                    position: professionalExperiences[0].position,
                    startDate: professionalExperiences[0].startDate,
                    endDate: professionalExperiences[0].endDate,
                    description: professionalExperiences[0].description,
                    file: professionalExperiences[0].file,
                  },
                ]
              : [
                  {
                    company: '',
                    position: '',
                    startDate: undefined,
                    endDate: undefined,
                    description: '',
                    file: '',
                  },
                ],
          // Send only the first skill to maintain compatibility with the current type structure
          professionalSkills:
            professionalSkills.length > 0
              ? [
                  {
                    name: professionalSkills[0].name,
                    description: professionalSkills[0].description,
                    level: (professionalSkills[0].level as EmployeeSkillLevel) || undefined,
                    yearsOfExperience: professionalSkills[0].yearsOfExperience,
                    file: professionalSkills[0].file,
                  },
                ]
              : [
                  {
                    name: '',
                    description: '',
                    level: undefined,
                    yearsOfExperience: 0,
                    file: '',
                  },
                ],
          otherFiles: curriculumFiles.map((item) => item.file),
        },
        isActive: formData.isActive ?? true,
      };

      if (isEditing && selectedEmployee?._id) {
        await updateEmployee(selectedEmployee._id, employeeData);
        toast.success('Colaborador atualizado com sucesso');
        onOpenChange(false);
        onSuccess();
      } else {
        await createEmployee(employeeData);
        toast.success('Colaborador criado com sucesso');
        onOpenChange(false);
        onSuccess();
      }
    } catch (error) {
      console.error('Error saving employee:', error);
    } finally {
      setLoading(false);
    }
  };

  const getModalTitle = () => {
    switch (mode) {
      case 'view':
        return 'Visualizar Colaborador';
      case 'edit':
        return 'Editar Colaborador';
      default:
        return 'Novo Colaborador';
    }
  };

  const getModalDescription = () => {
    switch (mode) {
      case 'view':
        return 'Visualize as informações do colaborador.';
      case 'edit':
        return 'Edite as informações do colaborador.';
      default:
        return 'Preencha os dados para cadastrar um novo colaborador.';
    }
  };

  if (!open) return null;

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getModalTitle()}</DialogTitle>
          <DialogDescription>{getModalDescription()}</DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="personal">Dados Pessoais</TabsTrigger>
            <TabsTrigger value="employee">Dados do Colaborador</TabsTrigger>
            <TabsTrigger value="curriculum">Currículo</TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name" className="text-right">
                  Nome Completo *
                </Label>
                <Input
                  id="name"
                  value={formData.personalData?.name || ''}
                  onChange={(e) => handlePersonalDataChange('name', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'Digite o nome completo' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>

              <div>
                <Label htmlFor="cpf" className="text-right">
                  CPF
                </Label>
                <Input
                  id="cpf"
                  value={formData.personalData?.cpf || ''}
                  onChange={(e) => handlePersonalDataChange('cpf', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? '000.000.000-00' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                  maxLength={14}
                  inputMode="numeric"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="rg" className="text-right">
                  RG
                </Label>
                <Input
                  id="rg"
                  value={formData.personalData?.rg || ''}
                  onChange={(e) => handlePersonalDataChange('rg', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'Digite o RG' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>

              <div>
                <Label htmlFor="cnh" className="text-right">
                  CNH
                </Label>
                <Input
                  id="cnh"
                  value={formData.personalData?.cnh || ''}
                  onChange={(e) => handlePersonalDataChange('cnh', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? '00000000000' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                  maxLength={11}
                  inputMode="numeric"
                />
              </div>

              <div>
                <Label htmlFor="birthDate" className="text-right">
                  Data de Nascimento
                </Label>
                <div className="mt-1">
                  <DatePicker
                    id="birthDate"
                    date={formData.personalData?.birthDate}
                    onDateChange={(date) => handlePersonalDataChange('birthDate', date)}
                    placeholder="Selecione a data"
                    disabled={isReadOnly}
                    enableYearNavigation={true}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone" className="text-right">
                  Telefone
                </Label>
                <Input
                  id="phone"
                  value={formData.personalData?.phone || ''}
                  onChange={(e) => handlePersonalDataChange('phone', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? '(00) 00000-0000' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                  maxLength={15}
                  inputMode="numeric"
                />
              </div>

              <div>
                <Label htmlFor="email" className="text-right">
                  E-mail Pessoal
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.personalData?.email || ''}
                  onChange={(e) => handlePersonalDataChange('email', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'email@exemplo.com' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>
            </div>

            {/* Address */}
            <h4 className="text-md font-medium text-gray-800 mt-6">Endereço</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="zipCode" className="text-right">
                  CEP
                </Label>
                <Input
                  id="zipCode"
                  value={formData.personalData?.address?.zipCode || ''}
                  onChange={(e) => handleAddressChange('zipCode', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? '00000-000' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                  maxLength={9}
                  inputMode="numeric"
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="street" className="text-right">
                  Rua
                </Label>
                <Input
                  id="street"
                  value={formData.personalData?.address?.street || ''}
                  onChange={(e) => handleAddressChange('street', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'Nome da rua' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="number" className="text-right">
                  Número
                </Label>
                <Input
                  id="number"
                  value={formData.personalData?.address?.number || ''}
                  onChange={(e) => handleAddressChange('number', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? '123' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>

              <div>
                <Label htmlFor="neighborhood" className="text-right">
                  Bairro
                </Label>
                <Input
                  id="neighborhood"
                  value={formData.personalData?.address?.neighborhood || ''}
                  onChange={(e) => handleAddressChange('neighborhood', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'Nome do bairro' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>

              <div>
                <Label htmlFor="complement" className="text-right">
                  Complemento
                </Label>
                <Input
                  id="complement"
                  value={formData.personalData?.address?.complement || ''}
                  onChange={(e) => handleAddressChange('complement', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'Apto, sala, etc.' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="employee" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sectorId" className="text-right">
                  Setor
                </Label>
                <div className="mt-1">
                  <SectorSelect
                    value={formData.employeeData?.sectorId || ''}
                    onChange={(value) => handleEmployeeDataChange('sectorId', value)}
                    placeholder="Selecione o setor"
                    disabled={isReadOnly}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="functionId" className="text-right">
                  Função
                </Label>
                <div className="mt-1">
                  <FunctionSelect
                    value={formData.employeeData?.functionId || ''}
                    onChange={(value) => handleEmployeeDataChange('functionId', value)}
                    placeholder="Selecione a função"
                    disabled={isReadOnly}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="status" className="text-right">
                  Status
                </Label>
                <div className="mt-1">
                  <Select
                    value={formData.employeeData?.status || ''}
                    onValueChange={(value) => handleEmployeeDataChange('status', value)}
                    disabled={isReadOnly}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={EmployeeStatusEnum.ATIVO}>Ativo</SelectItem>
                      <SelectItem value={EmployeeStatusEnum.FERIAS}>Férias</SelectItem>
                      <SelectItem value={EmployeeStatusEnum.AFASTADO}>Afastado</SelectItem>
                      <SelectItem value={EmployeeStatusEnum.DEMITIDO}>Demitido</SelectItem>
                      <SelectItem value={EmployeeStatusEnum.INATIVO}>Inativo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="admissionDate" className="text-right">
                  Data de Admissão
                </Label>
                <div className="mt-1">
                  <DatePicker
                    id="admissionDate"
                    date={formData.employeeData?.admissionDate}
                    onDateChange={(date) => handleEmployeeDataChange('admissionDate', date)}
                    placeholder="Selecione a data"
                    disabled={isReadOnly}
                    enableYearNavigation={true}
                  />
                </div>
              </div>

              {/* Only show departure date when status is DEMITIDO */}
              {formData.employeeData?.status === EmployeeStatusEnum.DEMITIDO && (
                <div>
                  <Label htmlFor="departureDate" className="text-right">
                    Data de Saída
                  </Label>
                  <div className="mt-1">
                    <DatePicker
                      id="departureDate"
                      date={formData.employeeData?.departureDate}
                      onDateChange={(date) => handleEmployeeDataChange('departureDate', date)}
                      placeholder="Selecione a data"
                      disabled={isReadOnly}
                      enableYearNavigation={true}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="corporateEmail" className="text-right">
                  E-mail Corporativo
                </Label>
                <Input
                  id="corporateEmail"
                  type="email"
                  value={formData.employeeData?.corporateEmail || ''}
                  onChange={(e) => handleEmployeeDataChange('corporateEmail', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'email@empresa.com' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>

              <div>
                <Label htmlFor="corporatePhone" className="text-right">
                  Telefone Corporativo
                </Label>
                <Input
                  id="corporatePhone"
                  value={formData.employeeData?.corporatePhone || ''}
                  onChange={(e) => handleEmployeeDataChange('corporatePhone', e.target.value)}
                  className="mt-1"
                  placeholder={!isReadOnly ? '(00) 00000-0000' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                  maxLength={15}
                  inputMode="numeric"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="curriculum" className="space-y-4">
            {/* Schooling */}
            <h4 className="text-md font-medium text-gray-800">Escolaridade</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="schoolingType" className="text-right">
                  Tipo de Escolaridade
                </Label>
                <div className="mt-1">
                  <Select
                    value={formData.curriculum?.schooling?.type || ''}
                    onValueChange={(value) => handleSchoolingChange('type', value)}
                    disabled={isReadOnly}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecione a escolaridade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={EmployeeSchoolingEnum.NAO_INFORMADO}>Não Informado</SelectItem>
                      <SelectItem value={EmployeeSchoolingEnum.ANALFABETO}>Analfabeto</SelectItem>
                      <SelectItem value={EmployeeSchoolingEnum.ENSINO_FUNDAMENTAL}>Ensino Fundamental</SelectItem>
                      <SelectItem value={EmployeeSchoolingEnum.ENSINO_MEDIO}>Ensino Médio</SelectItem>
                      <SelectItem value={EmployeeSchoolingEnum.ENSINO_SUPERIOR}>Ensino Superior</SelectItem>
                      <SelectItem value={EmployeeSchoolingEnum.POS_GRADUACAO}>Pós-graduação</SelectItem>
                      <SelectItem value={EmployeeSchoolingEnum.MESTRADO}>Mestrado</SelectItem>
                      <SelectItem value={EmployeeSchoolingEnum.DOUTORADO}>Doutorado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Only show completion date when education level requires it */}
              {formData.curriculum?.schooling?.type !== EmployeeSchoolingEnum.NAO_INFORMADO &&
                formData.curriculum?.schooling?.type !== EmployeeSchoolingEnum.ANALFABETO && (
                  <div>
                    <Label htmlFor="completionDate" className="text-right">
                      Data de Conclusão
                    </Label>
                    <div className="mt-1">
                      <DatePicker
                        id="completionDate"
                        date={formData.curriculum?.schooling?.completionDate}
                        onDateChange={(date) => handleSchoolingChange('completionDate', date)}
                        placeholder="Selecione a data"
                        disabled={isReadOnly}
                        enableYearNavigation={true}
                      />
                    </div>
                  </div>
                )}
            </div>

            {/* Show Course and Institution only for higher education levels */}
            {(formData.curriculum?.schooling?.type === EmployeeSchoolingEnum.ENSINO_SUPERIOR ||
              formData.curriculum?.schooling?.type === EmployeeSchoolingEnum.POS_GRADUACAO ||
              formData.curriculum?.schooling?.type === EmployeeSchoolingEnum.MESTRADO ||
              formData.curriculum?.schooling?.type === EmployeeSchoolingEnum.DOUTORADO) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="course" className="text-right">
                    Curso
                  </Label>
                  <Input
                    id="course"
                    value={formData.curriculum?.schooling?.course || ''}
                    onChange={(e) => handleSchoolingChange('course', e.target.value)}
                    className="mt-1"
                    placeholder={!isReadOnly ? 'Nome do curso' : ''}
                    disabled={isReadOnly}
                    readOnly={isReadOnly}
                  />
                </div>

                <div>
                  <Label htmlFor="institution" className="text-right">
                    Instituição
                  </Label>
                  <Input
                    id="institution"
                    value={formData.curriculum?.schooling?.institution || ''}
                    onChange={(e) => handleSchoolingChange('institution', e.target.value)}
                    className="mt-1"
                    placeholder={!isReadOnly ? 'Nome da instituição' : ''}
                    disabled={isReadOnly}
                    readOnly={isReadOnly}
                  />
                </div>
              </div>
            )}

            {/* Schooling Document Upload */}
            {formData.curriculum?.schooling?.type !== EmployeeSchoolingEnum.NAO_INFORMADO &&
              formData.curriculum?.schooling?.type !== EmployeeSchoolingEnum.ANALFABETO && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Documento de Escolaridade</Label>
                  <div className="flex items-center gap-2">
                    {!isReadOnly && !formData.curriculum?.schooling?.file && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const input = document.createElement('input');
                          input.type = 'file';
                          input.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
                          input.onchange = (e) => {
                            const file = (e.target as HTMLInputElement).files?.[0];
                            if (file) {
                              handleSchoolingFileUpload(file);
                            }
                          };
                          input.click();
                        }}
                        className="flex items-center gap-2"
                      >
                        <UploadIcon className="h-4 w-4" />
                        Carregar Documento
                      </Button>
                    )}
                    {formData.curriculum?.schooling?.file && (
                      <div className="flex items-center justify-between w-full p-2 bg-gray-50 rounded border">
                        <div className="flex items-center gap-2">
                          <FileIcon className="h-4 w-4 text-gray-600" />
                          <span className="text-sm text-gray-700">
                            {schoolingFileName ||
                              getFileName(formData.curriculum?.schooling?.file || '', 'diploma.pdf')}
                          </span>
                        </div>
                        {!isReadOnly && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={removeSchoolingFile}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <XIcon className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

            {/* Separator */}
            <div className="border-t border-gray-200 my-6"></div>

            {/* Professional Experience */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-md font-medium text-gray-800">Habilidades Profissionais</h4>
                {!isReadOnly && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addProfessionalSkill}
                    className="flex items-center gap-2"
                  >
                    <PlusIcon className="h-4 w-4" />
                    Adicionar Habilidade
                  </Button>
                )}
              </div>

              {professionalSkills.map((skill, index) => (
                <div key={index} className="space-y-4 p-4 border border-gray-200 rounded-lg relative">
                  {!isReadOnly && professionalSkills.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeProfessionalSkill(index)}
                      className="absolute top-2 right-2 text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <XIcon className="h-4 w-4" />
                    </Button>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`skillName-${index}`} className="text-right">
                        Nome da Habilidade
                      </Label>
                      <Input
                        id={`skillName-${index}`}
                        value={skill.name}
                        onChange={(e) => handleProfessionalSkillChange(index, 'name', e.target.value)}
                        className="mt-1"
                        placeholder={!isReadOnly ? 'Ex: Excel, AutoCAD' : ''}
                        disabled={isReadOnly}
                        readOnly={isReadOnly}
                      />
                    </div>

                    <div>
                      <Label htmlFor={`skillLevel-${index}`} className="text-right">
                        Nível
                      </Label>
                      <div className="mt-1">
                        <Select
                          value={skill.level}
                          onValueChange={(value) => handleProfessionalSkillChange(index, 'level', value)}
                          disabled={isReadOnly}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Selecione o nível" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={EmployeeSkillLevelEnum.BASICO}>Básico</SelectItem>
                            <SelectItem value={EmployeeSkillLevelEnum.INTERMEDIARIO}>Intermediário</SelectItem>
                            <SelectItem value={EmployeeSkillLevelEnum.AVANCADO}>Avançado</SelectItem>
                            <SelectItem value={EmployeeSkillLevelEnum.ESPECIALISTA}>Especialista</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`yearsOfExperience-${index}`} className="text-right">
                        Anos de Experiência
                      </Label>
                      <Input
                        id={`yearsOfExperience-${index}`}
                        type="number"
                        value={skill.yearsOfExperience}
                        onChange={(e) =>
                          handleProfessionalSkillChange(index, 'yearsOfExperience', parseInt(e.target.value) || 0)
                        }
                        className="mt-1"
                        placeholder={!isReadOnly ? '0' : ''}
                        disabled={isReadOnly}
                        readOnly={isReadOnly}
                        min="0"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor={`skillDescription-${index}`} className="text-right">
                      Descrição da Habilidade
                    </Label>
                    <Textarea
                      id={`skillDescription-${index}`}
                      value={skill.description}
                      onChange={(e) => handleProfessionalSkillChange(index, 'description', e.target.value)}
                      className="mt-1"
                      placeholder={!isReadOnly ? 'Descreva a habilidade e experiência' : ''}
                      disabled={isReadOnly}
                      readOnly={isReadOnly}
                      rows={3}
                    />
                  </div>

                  {/* Skill File Upload */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Certificado/Comprovante</Label>
                    <div className="flex items-center gap-2">
                      {!isReadOnly && !skill.file && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
                            input.onchange = (e) => {
                              const file = (e.target as HTMLInputElement).files?.[0];
                              if (file) {
                                handleSkillFileUpload(index, file);
                              }
                            };
                            input.click();
                          }}
                          className="flex items-center gap-2"
                        >
                          <UploadIcon className="h-4 w-4" />
                          Carregar Certificado
                        </Button>
                      )}
                      {skill.file && (
                        <div className="flex items-center justify-between w-full p-2 bg-gray-50 rounded border">
                          <div className="flex items-center gap-2">
                            <FileIcon className="h-4 w-4 text-gray-600" />
                            <span className="text-sm text-gray-700">{skill.fileName || 'certificado.pdf'}</span>
                          </div>
                          {!isReadOnly && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeSkillFile(index)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <XIcon className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Professional Experience */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-md font-medium text-gray-800">Experiências Profissionais</h4>
                {!isReadOnly && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addProfessionalExperience}
                    className="flex items-center gap-2"
                  >
                    <PlusIcon className="h-4 w-4" />
                    Adicionar Experiência
                  </Button>
                )}
              </div>

              {professionalExperiences.map((experience, index) => (
                <div key={index} className="space-y-4 p-4 border border-gray-200 rounded-lg relative">
                  {!isReadOnly && professionalExperiences.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeProfessionalExperience(index)}
                      className="absolute top-2 right-2 text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <XIcon className="h-4 w-4" />
                    </Button>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`experienceCompany-${index}`} className="text-right">
                        Empresa
                      </Label>
                      <Input
                        id={`experienceCompany-${index}`}
                        value={experience.company}
                        onChange={(e) => handleProfessionalExperienceChange(index, 'company', e.target.value)}
                        className="mt-1"
                        placeholder={!isReadOnly ? 'Nome da empresa' : ''}
                        disabled={isReadOnly}
                        readOnly={isReadOnly}
                      />
                    </div>

                    <div>
                      <Label htmlFor={`experiencePosition-${index}`} className="text-right">
                        Cargo
                      </Label>
                      <Input
                        id={`experiencePosition-${index}`}
                        value={experience.position}
                        onChange={(e) => handleProfessionalExperienceChange(index, 'position', e.target.value)}
                        className="mt-1"
                        placeholder={!isReadOnly ? 'Cargo ocupado' : ''}
                        disabled={isReadOnly}
                        readOnly={isReadOnly}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`experienceStartDate-${index}`} className="text-right">
                        Data de Início
                      </Label>
                      <div className="mt-1">
                        <DatePicker
                          id={`experienceStartDate-${index}`}
                          date={experience.startDate}
                          onDateChange={(date) => handleProfessionalExperienceChange(index, 'startDate', date)}
                          placeholder="Selecione a data"
                          disabled={isReadOnly}
                          enableYearNavigation={true}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor={`experienceEndDate-${index}`} className="text-right">
                        Data de Fim
                      </Label>
                      <div className="mt-1">
                        <DatePicker
                          id={`experienceEndDate-${index}`}
                          date={experience.endDate}
                          onDateChange={(date) => handleProfessionalExperienceChange(index, 'endDate', date)}
                          placeholder="Selecione a data"
                          disabled={isReadOnly}
                          enableYearNavigation={true}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor={`experienceDescription-${index}`} className="text-right">
                      Descrição das Atividades
                    </Label>
                    <Textarea
                      id={`experienceDescription-${index}`}
                      value={experience.description}
                      onChange={(e) => handleProfessionalExperienceChange(index, 'description', e.target.value)}
                      className="mt-1"
                      placeholder={!isReadOnly ? 'Descreva as principais atividades realizadas' : ''}
                      disabled={isReadOnly}
                      readOnly={isReadOnly}
                      rows={3}
                    />
                  </div>

                  {/* Experience File Upload */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Documento da Experiência</Label>
                    <div className="flex items-center gap-2">
                      {!isReadOnly && !experience.file && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
                            input.onchange = (e) => {
                              const file = (e.target as HTMLInputElement).files?.[0];
                              if (file) {
                                handleExperienceFileUpload(index, file);
                              }
                            };
                            input.click();
                          }}
                          className="flex items-center gap-2"
                        >
                          <UploadIcon className="h-4 w-4" />
                          Carregar Documento
                        </Button>
                      )}
                      {experience.file && (
                        <div className="flex items-center justify-between w-full p-2 bg-gray-50 rounded border">
                          <div className="flex items-center gap-2">
                            <FileIcon className="h-4 w-4 text-gray-600" />
                            <span className="text-sm text-gray-700">{experience.fileName || 'experiencia.pdf'}</span>
                          </div>
                          {!isReadOnly && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeExperienceFile(index)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <XIcon className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* General Curriculum Documents */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-md font-medium text-gray-800">Documentos Adicionais do Currículo</h4>
                {!isReadOnly && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0];
                        if (file) {
                          handleCurriculumFileUpload(file);
                        }
                      };
                      input.click();
                    }}
                    className="flex items-center gap-2"
                  >
                    <UploadIcon className="h-4 w-4" />
                    Adicionar Documento
                  </Button>
                )}
              </div>

              {curriculumFiles.length > 0 && (
                <div className="space-y-2">
                  {curriculumFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                      <div className="flex items-center gap-2">
                        <FileIcon className="h-4 w-4 text-gray-600" />
                        <span className="text-sm text-gray-700">{file.fileName || `documento-${index + 1}.pdf`}</span>
                      </div>
                      {!isReadOnly && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCurriculumFile(index)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <XIcon className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Active Status - Always visible at bottom */}
        <div className="flex items-center space-x-2 pt-4 border-t">
          <Checkbox
            id="isActive"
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
            Colaborador Ativo
          </Label>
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
              {loading ? (
                <>
                  <Loader2Icon className="h-4 w-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : isEditing ? (
                'Salvar'
              ) : (
                'Criar'
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
