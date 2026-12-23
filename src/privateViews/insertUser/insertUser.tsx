import { useNavigate, useOutletContext } from "react-router-dom";
import { useCallback, useState, useEffect } from 'react';
import { toast } from "react-toastify";
import { FaUserPlus, FaMoneyBillWave, FaGraduationCap, FaExchangeAlt } from 'react-icons/fa';
import { useFieldArray } from 'react-hook-form';
import { CollapsibleSection } from "../../components/CollapsibleSection";
import { FormField } from "../../components/FormField";
import type { TypeLogin_insert } from "./schema/schema";
import SpinnerGeneral from "../../layouts/components/spinnerGeneral";
import AnimatedPage from "../../components/AnimatedPage";
import { ActionButtons } from "../../components/ActionButtons";
import { useInsertUserForm } from "./hook/useUserForm";
import { useAddUser } from "./hook/useAddUser";
import { userActiveAPI } from "../../apis/login";
import { getStoredRateAPI, type BCVRateResponse } from "../../apis/bank";

// Opciones para el estado del estudiante
const studentStatusOptions = [
  { value: 'pendiente', text: 'Pendiente' },
  { value: 'regular', text: 'Regular' },
  { value: 'repitiente', text: 'Repitiente' },
  { value: 'condicionado', text: 'Condicionado' },
  { value: 'inactivo', text: 'Inactivo' }
];

// Opciones para grado y sección
const gradeOptions = ['1ro', '2do', '3ro', '4to', '5to', '6to'];
const sectionOptions = ['A', 'B', 'C', 'D'];

// Componente para el formulario del representante
const RepresentativeForm = ({ register, errors, bcvRate }: any) => {
  const formatUsd = (val: number) =>
    new Intl.NumberFormat('es-VE', { style: 'currency', currency: 'USD' }).format(val);

  const [initialBalance, setInitialBalance] = useState<number>(0);

  return (
    <CollapsibleSection title="Datos del Representante">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 max-w-4xl mx-auto">
        <div className="md:col-span-2">
          <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">Información Personal</h3>
        </div>
        
        <div className="flex justify-center">
          <div className="w-full max-w-md">
            <FormField 
              id="representativeData.fullName" 
              label="Nombre Completo *" 
              required={true} 
              register={register} 
              error={errors?.representativeData?.fullName} 
            />
          </div>
        </div>
        
        <div className="flex justify-center">
          <div className="w-full max-w-md">
            <FormField 
              id="representativeData.identityCard" 
              label="Cédula de Identidad *" 
              required={true} 
              register={register} 
              error={errors?.representativeData?.identityCard} 
            />
          </div>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-md">
            <FormField 
              id="representativeData.relationship" 
              label="Relación con el Estudiante *" 
              required={true} 
              register={register} 
              error={errors?.representativeData?.relationship} 
            />
          </div>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-md">
            <FormField 
              id="representativeData.phone" 
              label="Teléfono *" 
              required={true} 
              register={register} 
              error={errors?.representativeData?.phone} 
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">Dirección</h3>
        </div>

        <div className="flex justify-center md:col-span-2">
          <div className="w-full max-w-2xl">
            <FormField 
              id="representativeData.address" 
              label="Dirección Completa *" 
              required={true} 
              register={register} 
              error={errors?.representativeData?.address} 
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">Información Financiera</h3>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-md">
            <FormField 
              type="number"
              id="representativeData.initialBalance" 
              label="Saldo Inicial Global (Bs)" 
              register={register} 
              error={errors?.representativeData?.initialBalance} 
              validation={{
                valueAsNumber: true,
                validate: (value) => !isNaN(value) || "Debe ser un número válido"
              }}
              onChange={(e) => setInitialBalance(parseFloat(e.target.value) || 0)}
            />
            <p className="text-xs text-gray-500 mt-1">
              Si no se asigna saldo por estudiante, este monto se distribuirá equitativamente.
            </p>
            {initialBalance > 0 && bcvRate && (
              <p className="text-xs text-blue-600 mt-1">
                ≈ {formatUsd(initialBalance / bcvRate.PriceRateBCV)}
              </p>
            )}
          </div>
        </div>
      </div>
    </CollapsibleSection>
  );
};

// Componente para el listado de estudiantes
const StudentsForm = ({ control, register, errors, bcvRate }: any) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "studentsData"
  });

  const [balances, setBalances] = useState<Record<number, number>>({});

  const addStudent = () => {
    append({
      fullName: '',
      identityCard: '',
      birthDate: '',
      state: '',
      zone: '',
      addressDescription: '',
      phone: '',
      nationality: '',
      birthCountry: '',
      hasAllergies: false,
      allergiesDescription: '',
      hasDiseases: false,
      diseasesDescription: '',
      emergencyContact: '',
      emergencyPhone: '',
      status: 'pendiente',
      currentGrade: '1ro',
      section: 'A',
      balance: 0,
      admissionDate: ''
    });
  };

  const formatUsd = (val: number) =>
    new Intl.NumberFormat('es-VE', { style: 'currency', currency: 'USD' }).format(val);

  return (
    <CollapsibleSection title="Estudiantes">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 text-center">
          <button
            type="button"
            onClick={addStudent}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
          >
            <span className="mr-2">+</span>
            Agregar Estudiante
          </button>
          <p className="text-sm text-gray-500 mt-2">
            {fields.length} estudiante(s) agregado(s)
          </p>
        </div>

        {fields.map((field, index) => (
          <div key={field.id} className="mb-8 p-6 border border-gray-200 rounded-lg bg-white shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
              <h4 className="text-lg font-semibold text-gray-800 mb-2 sm:mb-0">
                <FaGraduationCap className="inline mr-2 text-blue-500" />
                Estudiante #{index + 1}
              </h4>
              <button
                type="button"
                onClick={() => remove(index)}
                className="flex items-center px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
              >
                <span className="mr-1">🗑</span>
                Eliminar Estudiante
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h5 className="text-md font-semibold text-gray-600 border-b pb-2">Datos Personales</h5>
                  <FormField 
                    id={`studentsData.${index}.fullName`} 
                    label="Nombre Completo *" 
                    required={true} 
                    register={register} 
                    error={errors?.studentsData?.[index]?.fullName} 
                  />
                  <FormField 
                    id={`studentsData.${index}.identityCard`} 
                    label="Cédula de Identidad *" 
                    required={true} 
                    register={register} 
                    error={errors?.studentsData?.[index]?.identityCard} 
                  />
                  <FormField 
                    type="date"
                    id={`studentsData.${index}.birthDate`} 
                    label="Fecha de Nacimiento *" 
                    required={true} 
                    register={register} 
                    error={errors?.studentsData?.[index]?.birthDate} 
                  />
                  <FormField 
                    type="date"
                    id={`studentsData.${index}.admissionDate`} 
                    label="Fecha de Ingreso" 
                    register={register} 
                    error={errors?.studentsData?.[index]?.admissionDate} 
                  />
                  <FormField 
                    type="select"
                    id={`studentsData.${index}.status`} 
                    label="Estado Académico *" 
                    required={true}
                    register={register} 
                    error={errors?.studentsData?.[index]?.status}
                    options={studentStatusOptions}
                    defaultValue="pendiente"
                  />
                  <FormField 
                    type="select"
                    id={`studentsData.${index}.currentGrade`} 
                    label="Grado *" 
                    required={true}
                    register={register} 
                    error={errors?.studentsData?.[index]?.currentGrade}
                    options={gradeOptions.map(g => ({ value: g, text: g }))}
                    defaultValue="1ro"
                  />
                  <FormField 
                    type="select"
                    id={`studentsData.${index}.section`} 
                    label="Sección *" 
                    required={true}
                    register={register} 
                    error={errors?.studentsData?.[index]?.section}
                    options={sectionOptions.map(s => ({ value: s, text: s }))}
                    defaultValue="A"
                  />
                  <FormField 
                    type="number"
                    id={`studentsData.${index}.balance`} 
                    label="Saldo Inicial (Bs)" 
                    register={register} 
                    error={errors?.studentsData?.[index]?.balance}
                    validation={{
                      valueAsNumber: true,
                      validate: (value) => !isNaN(value) || "Debe ser un número válido"
                    }}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      setBalances(prev => ({ ...prev, [index]: val }));
                    }}
                  />
                  {balances[index] !== undefined && balances[index] > 0 && bcvRate && (
                    <p className="text-xs text-blue-600">
                      ≈ {formatUsd(balances[index] / bcvRate.PriceRateBCV)}
                    </p>
                  )}
                </div>

                <div className="space-y-4">
                  <h5 className="text-md font-semibold text-gray-600 border-b pb-2">Nacionalidad</h5>
                  <FormField 
                    id={`studentsData.${index}.nationality`} 
                    label="Nacionalidad *" 
                    required={true} 
                    register={register} 
                    error={errors?.studentsData?.[index]?.nationality} 
                  />
                  <FormField 
                    id={`studentsData.${index}.birthCountry`} 
                    label="País de Nacimiento *" 
                    required={true} 
                    register={register} 
                    error={errors?.studentsData?.[index]?.birthCountry} 
                  />
                  <FormField 
                    id={`studentsData.${index}.phone`} 
                    label="Teléfono" 
                    register={register} 
                    error={errors?.studentsData?.[index]?.phone} 
                  />
                </div>
              </div>

              <div className="border-t pt-4">
                <h5 className="text-md font-semibold text-gray-600 mb-4">Dirección</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField 
                    id={`studentsData.${index}.state`} 
                    label="Estado *" 
                    required={true} 
                    register={register} 
                    error={errors?.studentsData?.[index]?.state} 
                  />
                  <FormField 
                    id={`studentsData.${index}.zone`} 
                    label="Zona *" 
                    required={true} 
                    register={register} 
                    error={errors?.studentsData?.[index]?.zone} 
                  />
                </div>
                <div className="mt-4">
                  <div className="flex flex-col">
                    <label className="text-gray-700 font-bold mb-1">
                      Descripción de la Dirección *
                    </label>
                    <textarea
                      {...register(`studentsData.${index}.addressDescription`, {
                        required: "Este campo es requerido"
                      })}
                      className={`w-full px-3 py-2 border-2 border-solid ${
                        errors?.studentsData?.[index]?.addressDescription ? "border-red-500" : "border-gray-300"
                      } rounded-md focus:outline-none focus:ring focus:border-blue-300`}
                      rows={3}
                      placeholder="Calle, número, sector, referencia..."
                    />
                    {errors?.studentsData?.[index]?.addressDescription && (
                      <span className="text-red-500 text-sm mt-1">
                        {errors.studentsData[index]?.addressDescription?.message}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h5 className="text-md font-semibold text-gray-600 mb-4">Información de Salud</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center mb-3">
                      <input
                        type="checkbox"
                        id={`studentsData.${index}.hasAllergies`}
                        {...register(`studentsData.${index}.hasAllergies`)}
                        className="h-5 w-5 mr-2"
                      />
                      <label htmlFor={`studentsData.${index}.hasAllergies`} className="font-medium">
                        ¿Tiene Alergias?
                      </label>
                    </div>
                    <textarea
                      {...register(`studentsData.${index}.allergiesDescription`)}
                      placeholder="Describa las alergias del estudiante..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white"
                      rows={2}
                    />
                  </div>
                  
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center mb-3">
                      <input
                        type="checkbox"
                        id={`studentsData.${index}.hasDiseases`}
                        {...register(`studentsData.${index}.hasDiseases`)}
                        className="h-5 w-5 mr-2"
                      />
                      <label htmlFor={`studentsData.${index}.hasDiseases`} className="font-medium">
                        ¿Tiene Enfermedades?
                      </label>
                    </div>
                    <textarea
                      {...register(`studentsData.${index}.diseasesDescription`)}
                      placeholder="Describa las enfermedades del estudiante..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white"
                      rows={2}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h5 className="text-md font-semibold text-gray-600 mb-4">Contacto de Emergencia</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField 
                    id={`studentsData.${index}.emergencyContact`} 
                    label="Nombre del Contacto *" 
                    required={true} 
                    register={register} 
                    error={errors?.studentsData?.[index]?.emergencyContact} 
                  />
                  <FormField 
                    id={`studentsData.${index}.emergencyPhone`} 
                    label="Teléfono de Emergencia *" 
                    required={true} 
                    register={register} 
                    error={errors?.studentsData?.[index]?.emergencyPhone} 
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </CollapsibleSection>
  );
};

// ─── Props del componente ─────────────────────────────────────────────
interface InsertUserProps {
  /**
   * Cuando se define, el nivel de acceso del nuevo usuario queda bloqueado
   * a ese valor y el selector de "Nivel de Acceso" se oculta.
   */
  forceNivel?: number;
}

export default function InsertUser({ forceNivel }: InsertUserProps = {}) {
  const navigate = useNavigate();
  const sessionContext = useOutletContext<{ nivel?: number } | undefined>();
  const [apiNivel, setApiNivel] = useState<number | undefined>(undefined);
  const [sessionChecked, setSessionChecked] = useState(false);

  // El Outlet de UserLayout no propaga el contexto de sesión, por lo que se
  // consulta la sesión activa para conocer el nivel del usuario logueado
  useEffect(() => {
    if (sessionContext?.nivel !== undefined) {
      setSessionChecked(true);
      return;
    }
    let active = true;
    userActiveAPI()
      .then((resp) => {
        if (active && resp.result) setApiNivel(resp.content.nivel);
      })
      .catch(() => { /* si falla, el backend sigue validando los permisos */ })
      .finally(() => { if (active) setSessionChecked(true); });
    return () => { active = false; };
  }, [sessionContext?.nivel]);

  const sessionNivel = sessionContext?.nivel ?? apiNivel;
  // Financiero (3), Secretario (4) y Administrativo 2 (5) solo pueden crear Representantes
  const effectiveForceNivel = forceNivel ?? (sessionNivel === 3 || sessionNivel === 4 || sessionNivel === 5 ? 1 : undefined);
  const [formKey, setFormKey] = useState(0);
  const [bcvRate, setBcvRate] = useState<BCVRateResponse | null>(null);
  const { register, handleSubmit, reset, control, watch, setValue, formState: { errors } } = useInsertUserForm();
  const { mutate, reset: resetMutation, isPending } = useAddUser();

  const nivel = watch('nivel');
  const isRepresentative = nivel === 1;
  const isAdministrator = nivel === 2;
  const isFuncional = nivel === 3;
  const isSecretario = nivel === 4;
  const isAdmin2 = nivel === 5;
  const isCoordinador = nivel === 6;
  const isSocio = nivel === 7;
  // Niveles que comparten los mismos campos (phone + identityCard): 2, 3, 4, 5, 6 y 7
  const requiresContactData = isAdministrator || isFuncional || isSecretario || isAdmin2 || isCoordinador || isSocio;
  const students = watch('studentsData') || [];

  // El selector se oculta mientras se verifica la sesión para evitar que se vea un instante
  const hideNivelSelector = effectiveForceNivel !== undefined || (forceNivel === undefined && !sessionChecked);

  useEffect(() => {
    if (effectiveForceNivel !== undefined) {
      setValue('nivel', effectiveForceNivel);
    }
  }, [effectiveForceNivel, setValue]);

  // Al seleccionar un rol distinto a representante se descartan los datos de
  // representante y estudiantes
  useEffect(() => {
    if (nivel === 2 || nivel === 3 || nivel === 4 || nivel === 5 || nivel === 6 || nivel === 7) {
      setValue('representativeData', undefined);
      setValue('studentsData', []);
    }
  }, [nivel, setValue]);

  useEffect(() => {
    const fetchRate = async () => {
      try {
        const res = await getStoredRateAPI();
        if (res.result && res.content) setBcvRate(res.content);
      } catch (error) {
        console.error('Error al obtener tasa BCV', error);
      }
    };
    fetchRate();
  }, []);

  const onSubmit = useCallback(
    (formdata: TypeLogin_insert) => {
      mutate(formdata, {
        onSuccess: (dataAPI) => {
          if (dataAPI.result) {
            reset();
            resetMutation();
            setFormKey((prev) => prev + 1);
          }
        },
        onError: () => {
          toast.error("No se pudo registrar el usuario. Verifica los datos.");
        }
      });
    },
    [mutate, reset, resetMutation]
  );

  const onInvalid = useCallback((err: unknown) => {
    console.warn(err);
    toast.error("No se pudo registrar el usuario. Verifica los datos.");
  }, []);

  const handleCancel = useCallback(() => {
    if (forceNivel !== undefined) {
      navigate('/funcional/users/list');
    } else {
      navigate('/admin/users/list');
    }
  }, [navigate, forceNivel]);

  const handleClear = useCallback(() => {
    reset();
    setFormKey(prev => prev + 1); 
    toast.info("Formulario limpiado");
  }, [reset]);

  const totalStudentBalance = students.reduce((sum: number, student: any) => sum + (Number(student.balance) || 0), 0);
  const globalBalance = watch('representativeData.initialBalance') || 0;

  const formatBs = (val: number) =>
    new Intl.NumberFormat('es-VE', { style: 'currency', currency: 'VES' }).format(val);
  const formatUsd = (val: number) =>
    new Intl.NumberFormat('es-VE', { style: 'currency', currency: 'USD' }).format(val);

  // Etiqueta dinámica para los campos de contacto
  const contactLabel = isSecretario ? 'secretario' : isFuncional ? 'funcional' : isCoordinador ? 'coordinador' : 'administrador';

  return (
    <>
      {isPending && <SpinnerGeneral />}
      
      <AnimatedPage className="flex justify-center">
        <div className="w-full max-w-6xl mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-2 flex items-center justify-center">
              <FaUserPlus className="mr-3" />
              Registrar Usuarios del Sistema
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Complete los datos del usuario. Los campos marcados con <span className="text-red-500">*</span> son obligatorios.
            </p>
            {bcvRate && (
              <div className="mt-3 inline-flex items-center bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm text-blue-800">
                <FaExchangeAlt className="mr-2" />
                Tasa BCV: {bcvRate.PriceRateBCV.toFixed(2)} Bs/USD
              </div>
            )}
          </div>

          <ActionButtons 
            onCancel={handleCancel} 
            onClear={handleClear} 
          />

          <form 
            key={formKey}
            onSubmit={handleSubmit(onSubmit, onInvalid)}
            className="space-y-8"
          >
            <div className="bg-white rounded-xl shadow-md p-6 max-w-4xl mx-auto">
              <h3 className="text-xl font-bold text-gray-800 mb-6 text-center border-b pb-3">
                Datos Principales del Usuario
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex justify-center">
                  <div className="w-full max-w-sm">
                    <FormField 
                      id="usermail" 
                      label="Email del Usuario *" 
                      required={true} 
                      register={register} 
                      error={errors.usermail} 
                      type="email"
                    />
                  </div>
                </div>
                
                <div className="flex justify-center">
                  <div className="w-full max-w-sm">
                    <FormField 
                      id="userlogin" 
                      label="ID del Usuario *" 
                      required={true} 
                      register={register} 
                      error={errors.userlogin} 
                    />
                  </div>
                </div>

                <div className="flex justify-center">
                  <div className="w-full max-w-sm">
                    <FormField 
                      id="username" 
                      label="Nombre del Usuario" 
                      register={register} 
                      error={errors.username} 
                    />
                  </div>
                </div>

                {!hideNivelSelector && (
                  <div className="flex justify-center">
                    <div className="w-full max-w-sm">
                      <FormField 
                        type="select"
                        id="nivel" 
                        label="Nivel de Acceso *" 
                        required={true} 
                        register={register} 
                        error={errors.nivel}
                        defaultValue={1}
                        options={[
                          { value: 1, text: "Representante" },
                          { value: 2, text: "Administrador Principal" },
                          { value: 3, text: "Financiero" },
                          { value: 4, text: "Administrativo" },
                          { value: 5, text: "Administrativo 2" },
                          { value: 6, text: "Coordinador de Evaluación" },
                          { value: 7, text: "SOCIO" }
                        ]}
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-center">
                  <div className="w-full max-w-sm">
                    <FormField 
                      type="password"
                      id="userpass" 
                      label="Contraseña *" 
                      required={true} 
                      register={register} 
                      error={errors.userpass} 
                    />
                  </div>
                </div>

                <div className="flex justify-center">
                  <div className="w-full max-w-sm">
                    <FormField 
                      type="password"
                      id="userrepass" 
                      label="Confirmar Contraseña *" 
                      required={true} 
                      register={register} 
                      error={errors.userrepass} 
                    />
                  </div>
                </div>

                <div className="md:col-span-2 flex justify-center">
                  <div className="w-full max-w-sm">
                    <FormField 
                      type="checkbox"
                      id="userstatus" 
                      label="Usuario Activo" 
                      register={register} 
                    />
                  </div>
                </div>

                {requiresContactData && (
                  <>
                    <div className="flex justify-center">
                      <div className="w-full max-w-sm">
                        <FormField 
                          id="phone" 
                          label={`Teléfono del ${contactLabel} *`}
                          required 
                          register={register} 
                          error={errors.phone} 
                        />
                      </div>
                    </div>
                    <div className="flex justify-center">
                      <div className="w-full max-w-sm">
                        <FormField 
                          id="identityCard" 
                          label={`Cédula del ${contactLabel} *`}
                          required 
                          register={register} 
                          error={errors.identityCard} 
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {isRepresentative && (
              <>
                <RepresentativeForm register={register} errors={errors} bcvRate={bcvRate} />
                <StudentsForm control={control} register={register} errors={errors} bcvRate={bcvRate} />
                
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 max-w-4xl mx-auto">
                  <div className="flex items-center justify-center mb-4">
                    <FaMoneyBillWave className="text-blue-500 text-xl mr-2" />
                    <h4 className="text-lg font-semibold text-blue-800">Resumen del Registro</h4>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-700">
                      Se registrará un <strong className="text-blue-600">representante</strong> con 
                      <span className="font-bold mx-1">{students.length}</span>
                      estudiante(s) asociado(s).
                    </p>
                    {students.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm font-medium text-gray-600">Saldos individuales:</p>
                        <ul className="text-sm">
                          {students.map((student: any, idx: number) => (
                            <li key={idx} className="text-gray-700">
                              {student.fullName || `Estudiante ${idx+1}`}: {formatBs(Number(student.balance || 0))}
                              {bcvRate && Number(student.balance) > 0 && (
                                <span className="text-xs text-blue-600 ml-1">
                                  (≈ {formatUsd(Number(student.balance) / bcvRate.PriceRateBCV)})
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                        <p className="text-sm font-semibold text-blue-700 mt-2">
                          Total saldos: {formatBs(totalStudentBalance)}
                          {bcvRate && totalStudentBalance > 0 && (
                            <span className="text-xs text-blue-600 ml-1">
                              (≈ {formatUsd(totalStudentBalance / bcvRate.PriceRateBCV)})
                            </span>
                          )}
                        </p>
                        {globalBalance !== 0 && (
                          <p className="text-sm text-gray-500 mt-1">
                            (Saldo global ingresado: {formatBs(Number(globalBalance))})
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {isAdministrator && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6 max-w-4xl mx-auto text-center">
                <h4 className="text-lg font-semibold text-green-800 mb-3">Administrador Principal</h4>
                <p className="text-gray-700">
                  Se registrará un usuario con permisos administrativos completos.
                  <br />
                  Este usuario tendrá acceso y visualización de todo el sistema sin excepción.
                </p>
              </div>
            )}

            {isFuncional && (
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-6 max-w-4xl mx-auto text-center">
                <h4 className="text-lg font-semibold text-teal-800 mb-3">Usuario Financiero</h4>
                <p className="text-gray-700">
                  Se registrará un usuario con permisos financieros.
                  <br />
                  Este usuario podrá crear y consultar representantes, pero no tendrá acceso al resto del sistema.
                </p>
              </div>
            )}

            {isSecretario && (
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 max-w-4xl mx-auto text-center">
                <h4 className="text-lg font-semibold text-purple-800 mb-3">Usuario Administrativo</h4>
                <p className="text-gray-700">
                  Se registrará un usuario con permisos administrativos.
                  <br />
                  Este usuario podrá visualizar y registrar pagos, pero no tendrá acceso a la administración del sistema.
                </p>
              </div>
            )}
            {isAdmin2 && (
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 max-w-4xl mx-auto text-center">
                <h4 className="text-lg font-semibold text-orange-800 mb-3">Usuario Administrativo 2</h4>
                <p className="text-gray-700">
                  Se registrará un usuario con permisos administrativos de nivel 2.
                  <br />
                  Podrá consultar tasas, ranking, historial de pagos y gestionar pagos y balance manual.
                </p>
              </div>
            )}
            {isSocio && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 max-w-4xl mx-auto text-center">
                <h4 className="text-lg font-semibold text-emerald-800 mb-3">SOCIO</h4>
                <p className="text-gray-700">
                  Se registrará una cuenta SOCIO con acceso de lectura a estadísticas y resúmenes financieros.
                  <br />
                  No podrá crear usuarios ni ejecutar acciones administrativas destructivas.
                </p>
              </div>
            )}

            {isCoordinador && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-6 max-w-4xl mx-auto text-center">
                <h4 className="text-lg font-semibold text-indigo-800 mb-3">Coordinador de Evaluación</h4>
                <p className="text-gray-700">
                  Se registrará un usuario con permisos de SOLO LECTURA sobre todas las listas del sistema.
                  <br />
                  Podrá visualizar estudiantes, usuarios, materias, docentes, horarios y solicitudes, pero no podrá crear, editar ni eliminar nada.
                </p>
              </div>
            )}

            <div className="flex justify-center pt-4">
              <button
                type="submit"
                disabled={isPending}
                className="px-10 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
              >
                {isPending ? 'Registrando...' : 'Registrar Usuario'}
              </button>
            </div>
          </form>
        </div>
      </AnimatedPage>
    </>
  );
}