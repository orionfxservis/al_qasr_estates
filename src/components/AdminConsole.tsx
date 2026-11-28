import React, { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  BarChart3,
  Building2,
  Database,
  FileText,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type {
  Client,
  ClientRequirement,
  Emirate,
  FinancialTransaction,
  Language,
  ListingType,
  Owner,
  Property,
  PropertyStatus,
  PropertyType,
  RentalContract,
  StaffMember,
  TourPreset,
} from '../types';
import {
  OperationType,
  db,
  generateValidDocId,
  handleFirestoreError,
  isSuperAdminUser,
  signOutUser,
} from '../firebase';
import {
  INITIAL_PROPERTIES,
  SEED_CLIENTS,
  SEED_CONTRACTS,
  SEED_OWNERS,
  SEED_STAFF,
  SEED_TRANSACTIONS,
} from '../data/seedData';
import { formatAed, translations } from '../i18n';
import { FinancialReportsTab } from './admin/FinancialReportsTab';

type AdminTab = 'reports' | 'inventories' | 'crm' | 'contracts' | 'staff' | 'finance';

interface AdminConsoleProps {
  user: User | null;
  authReady: boolean;
  lang: Language;
  onBackToStorefront: () => void;
}

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  user,
  authReady,
  lang,
  onBackToStorefront,
}) => {
  const t = translations[lang].admin;
  const isAr = lang === 'ar';

  const [activeTab, setActiveTab] = useState<AdminTab>('reports');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Live Firestore collections (pre-populated with seed data until signed-in admin syncs)
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [owners, setOwners] = useState<Owner[]>(SEED_OWNERS);
  const [clients, setClients] = useState<Client[]>(SEED_CLIENTS);
  const [requirements, setRequirements] = useState<ClientRequirement[]>([]);
  const [contracts, setContracts] = useState<RentalContract[]>(SEED_CONTRACTS);
  const [staffList, setStaffList] = useState<StaffMember[]>(SEED_STAFF);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>(SEED_TRANSACTIONS);

  // CRM sub-tab
  const [crmView, setCrmView] = useState<'owners' | 'clients' | 'requirements'>('requirements');

  // Inline creation drawer states
  const [showPropForm, setShowPropForm] = useState(false);
  const [showOwnerForm, setShowOwnerForm] = useState(false);
  const [showClientForm, setShowClientForm] = useState(false);
  const [showContractForm, setShowContractForm] = useState(false);
  const [showStaffForm, setShowStaffForm] = useState(false);
  const [showTxForm, setShowTxForm] = useState(false);

  // Form states
  const [propForm, setPropForm] = useState({
    titleEn: '',
    titleAr: '',
    emirate: 'Dubai' as Emirate,
    communityEn: 'Palm Jumeirah',
    communityAr: 'نخلة جميرا',
    propertyType: 'Villa' as PropertyType,
    listingType: 'sale' as ListingType,
    priceAed: 18500000,
    bedrooms: 5,
    bathrooms: 6,
    areaSqft: 7800,
    status: 'available' as PropertyStatus,
    isInvestmentOpportunity: true,
    expectedRoiPct: 7.5,
    appreciation5YrPct: 30,
    lat: 25.1189,
    lng: 55.1342,
    tourPreset: 'palm_villa' as TourPreset,
    imageUrl: './src/assets/images/prop_palm_villa_1795794240330.jpg',
    ownerRefId: '',
    assignedStaffId: '',
    uploadedByAgentName: '',
  });

  const [ownerForm, setOwnerForm] = useState({
    fullName: '',
    nationality: 'United Arab Emirates',
    phone: '+971 50 ',
    email: '',
    emiratesIdRef: '',
    bankIbanRef: '',
    notes: '',
  });

  const [clientForm, setClientForm] = useState({
    fullName: '',
    nationality: 'United Arab Emirates',
    phone: '+971 50 ',
    email: '',
    clientType: 'buyer' as 'buyer' | 'tenant' | 'investor',
    budgetAed: 12000000,
    preferredEmirate: 'Dubai',
    assignedStaffId: '',
    notes: '',
  });

  const [contractForm, setContractForm] = useState({
    ejariNumber: `EJ-DXB-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`,
    propertyTitle: '',
    ownerName: '',
    tenantName: '',
    annualRentAed: 650000,
    securityDepositAed: 65000,
    chequesCount: 2,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
    status: 'active' as RentalContract['status'],
    renewalNotes: '',
  });

  const [staffForm, setStaffForm] = useState({
    fullName: '',
    email: '',
    phone: '+971 50 ',
    role: 'agent' as StaffMember['role'],
    assignedEmirate: 'Dubai',
    reraOrnNumber: 'BRN-',
    canManageInventory: true,
    canManageClientsOwners: true,
    canManageContracts: false,
    canManageStaff: false,
    canManageFinance: false,
  });

  const [txForm, setTxForm] = useState({
    type: 'income' as 'income' | 'expense',
    category: 'Sales Commission (2%)',
    amountAed: 250000,
    date: new Date().toISOString().slice(0, 10),
    propertyTitle: '',
    referenceNo: `REF-${Date.now().toString().slice(-5)}`,
    paymentMethod: 'Bank Transfer' as FinancialTransaction['paymentMethod'],
    description: '',
  });

  const isAuthorizedAdmin = isSuperAdminUser(user);

  // Attach real-time Firestore listeners only once auth is ready & admin verified
  useEffect(() => {
    if (!authReady || !isAuthorizedAdmin) return;

    const unsubs = [
      onSnapshot(
        collection(db, 'properties'),
        (snap) => setProperties(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Property, 'id'>) }))),
        (err) => handleFirestoreError(err, OperationType.LIST, 'properties'),
      ),
      onSnapshot(
        collection(db, 'owners'),
        (snap) => setOwners(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Owner, 'id'>) }))),
        (err) => handleFirestoreError(err, OperationType.LIST, 'owners'),
      ),
      onSnapshot(
        collection(db, 'clients'),
        (snap) => setClients(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Client, 'id'>) }))),
        (err) => handleFirestoreError(err, OperationType.LIST, 'clients'),
      ),
      onSnapshot(
        collection(db, 'requirements'),
        (snap) =>
          setRequirements(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClientRequirement, 'id'>) })),
          ),
        (err) => handleFirestoreError(err, OperationType.LIST, 'requirements'),
      ),
      onSnapshot(
        collection(db, 'contracts'),
        (snap) =>
          setContracts(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RentalContract, 'id'>) })),
          ),
        (err) => handleFirestoreError(err, OperationType.LIST, 'contracts'),
      ),
      onSnapshot(
        collection(db, 'staff'),
        (snap) =>
          setStaffList(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StaffMember, 'id'>) })),
          ),
        (err) => handleFirestoreError(err, OperationType.LIST, 'staff'),
      ),
      onSnapshot(
        collection(db, 'transactions'),
        (snap) =>
          setTransactions(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FinancialTransaction, 'id'>) })),
          ),
        (err) => handleFirestoreError(err, OperationType.LIST, 'transactions'),
      ),
    ];

    return () => unsubs.forEach((u) => u());
  }, [authReady, isAuthorizedAdmin]);

  // One-click UAE Luxury Portfolio Seed (Firestore when authenticated, local reset otherwise)
  const handleSeedPortfolio = async () => {
    setSeeding(true);
    try {
      if (!isAuthorizedAdmin) {
        setProperties(INITIAL_PROPERTIES);
        setOwners(SEED_OWNERS);
        setClients(SEED_CLIENTS);
        setContracts(SEED_CONTRACTS);
        setStaffList(SEED_STAFF);
        setTransactions(SEED_TRANSACTIONS);
        return;
      }
      const batch = writeBatch(db);
      INITIAL_PROPERTIES.forEach((p) => {
        const { id, ...rest } = p;
        batch.set(doc(db, 'properties', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      SEED_OWNERS.forEach((o) => {
        const { id, ...rest } = o;
        batch.set(doc(db, 'owners', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      SEED_CLIENTS.forEach((c) => {
        const { id, ...rest } = c;
        batch.set(doc(db, 'clients', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      SEED_CONTRACTS.forEach((ct) => {
        const { id, ...rest } = ct;
        batch.set(doc(db, 'contracts', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      SEED_STAFF.forEach((s) => {
        const { id, ...rest } = s;
        batch.set(doc(db, 'staff', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      SEED_TRANSACTIONS.forEach((tx) => {
        const { id, ...rest } = tx;
        batch.set(doc(db, 'transactions', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'batch_seed');
    } finally {
      setSeeding(false);
    }
  };

  // --- Inventory Actions ---
  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateValidDocId('prop');
    const resolvedAgentName = (
      propForm.uploadedByAgentName.trim() ||
      staffList.find((s) => s.id === propForm.assignedStaffId)?.fullName ||
      ''
    ).slice(0, 120);

    const newPropData: Omit<Property, 'id'> = {
      titleEn: propForm.titleEn.trim().slice(0, 140),
      titleAr: (propForm.titleAr.trim() || propForm.titleEn.trim()).slice(0, 140),
      emirate: propForm.emirate,
      communityEn: propForm.communityEn.trim().slice(0, 100),
      communityAr: (propForm.communityAr.trim() || propForm.communityEn.trim()).slice(0, 100),
      propertyType: propForm.propertyType,
      listingType: propForm.listingType,
      priceAed: Math.max(1000, Number(propForm.priceAed)),
      bedrooms: Math.max(0, Number(propForm.bedrooms)),
      bathrooms: Math.max(0, Number(propForm.bathrooms)),
      areaSqft: Math.max(100, Number(propForm.areaSqft)),
      status: propForm.status,
      isPublished: true,
      isInvestmentOpportunity: propForm.isInvestmentOpportunity,
      expectedRoiPct: Number(propForm.expectedRoiPct) || 7,
      appreciation5YrPct: Number(propForm.appreciation5YrPct) || 25,
      goldenVisaEligible: Number(propForm.priceAed) >= 2000000,
      paymentPlanEn: propForm.listingType === 'sale' ? '60/40 Flexible Plan' : '2 Cheques Annual',
      paymentPlanAr: propForm.listingType === 'sale' ? 'خطة سداد 60/40' : 'شيكان سنوياً',
      descriptionEn: `${propForm.propertyType} residence in ${propForm.communityEn}, ${propForm.emirate}.`,
      descriptionAr: `${propForm.propertyType} فاخر في ${propForm.communityAr}، ${propForm.emirate}.`,
      imageUrl: propForm.imageUrl,
      lat: Number(propForm.lat) || 25.1972,
      lng: Number(propForm.lng) || 55.2744,
      tourPreset: propForm.tourPreset,
      ownerRefId: propForm.ownerRefId.slice(0, 128),
      assignedStaffId: propForm.assignedStaffId.slice(0, 128),
      ...(resolvedAgentName ? { uploadedByAgentName: resolvedAgentName } : {}),
      features: ['3D Virtual Tour Ready', 'Smart Home Automation', 'Concierge Access'],
    };

    if (!isAuthorizedAdmin) {
      setProperties((prev) => [{ id, ...newPropData }, ...prev]);
      setShowPropForm(false);
      setPropForm((prev) => ({
        ...prev,
        titleEn: '',
        titleAr: '',
        assignedStaffId: '',
        uploadedByAgentName: '',
      }));
      return;
    }

    try {
      await setDoc(doc(db, 'properties', id), {
        ...newPropData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setShowPropForm(false);
      setPropForm((prev) => ({
        ...prev,
        titleEn: '',
        titleAr: '',
        assignedStaffId: '',
        uploadedByAgentName: '',
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `properties/${id}`);
    }
  };

  const handleToggleInvestment = async (p: Property) => {
    if (!isAuthorizedAdmin) {
      setProperties((prev) =>
        prev.map((item) =>
          item.id === p.id
            ? { ...item, isInvestmentOpportunity: !item.isInvestmentOpportunity }
            : item,
        ),
      );
      return;
    }
    try {
      await updateDoc(doc(db, 'properties', p.id), {
        isInvestmentOpportunity: !p.isInvestmentOpportunity,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `properties/${p.id}`);
    }
  };

  const handleUpdatePropertyStatus = async (p: Property, status: PropertyStatus) => {
    if (!isAuthorizedAdmin) {
      setProperties((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, status } : item)),
      );
      return;
    }
    try {
      await updateDoc(doc(db, 'properties', p.id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `properties/${p.id}`);
    }
  };

  const handleDeleteDoc = async (colName: string, id: string) => {
    if (!isAuthorizedAdmin) {
      if (colName === 'properties') setProperties((prev) => prev.filter((x) => x.id !== id));
      if (colName === 'owners') setOwners((prev) => prev.filter((x) => x.id !== id));
      if (colName === 'clients') setClients((prev) => prev.filter((x) => x.id !== id));
      if (colName === 'requirements') setRequirements((prev) => prev.filter((x) => x.id !== id));
      if (colName === 'contracts') setContracts((prev) => prev.filter((x) => x.id !== id));
      if (colName === 'staff') setStaffList((prev) => prev.filter((x) => x.id !== id));
      if (colName === 'transactions') setTransactions((prev) => prev.filter((x) => x.id !== id));
      return;
    }
    try {
      await deleteDoc(doc(db, colName, id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${colName}/${id}`);
    }
  };

  // --- Owner & Client Actions ---
  const handleCreateOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateValidDocId('owner');
    const newOwner: Omit<Owner, 'id'> = {
      fullName: ownerForm.fullName.trim().slice(0, 120),
      nationality: ownerForm.nationality.trim().slice(0, 60),
      phone: ownerForm.phone.trim().slice(0, 30),
      email: ownerForm.email.trim().slice(0, 120),
      emiratesIdRef: ownerForm.emiratesIdRef.trim().slice(0, 40),
      bankIbanRef: ownerForm.bankIbanRef.trim().slice(0, 60),
      notes: ownerForm.notes.trim().slice(0, 800),
    };
    const resetForm = () => {
      setShowOwnerForm(false);
      setOwnerForm({
        fullName: '',
        nationality: 'United Arab Emirates',
        phone: '+971 50 ',
        email: '',
        emiratesIdRef: '',
        bankIbanRef: '',
        notes: '',
      });
    };
    if (!isAuthorizedAdmin) {
      setOwners((prev) => [{ id, ...newOwner }, ...prev]);
      resetForm();
      return;
    }
    try {
      await setDoc(doc(db, 'owners', id), {
        ...newOwner,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      resetForm();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `owners/${id}`);
    }
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateValidDocId('client');
    const newClient: Omit<Client, 'id'> = {
      fullName: clientForm.fullName.trim().slice(0, 120),
      nationality: clientForm.nationality.trim().slice(0, 60),
      phone: clientForm.phone.trim().slice(0, 30),
      email: clientForm.email.trim().slice(0, 120),
      clientType: clientForm.clientType,
      budgetAed: Math.max(0, Number(clientForm.budgetAed) || 0),
      preferredEmirate: clientForm.preferredEmirate.slice(0, 60),
      assignedStaffId: clientForm.assignedStaffId.slice(0, 128),
      notes: clientForm.notes.trim().slice(0, 800),
    };
    const resetForm = () => {
      setShowClientForm(false);
      setClientForm({
        fullName: '',
        nationality: 'United Arab Emirates',
        phone: '+971 50 ',
        email: '',
        clientType: 'buyer',
        budgetAed: 12000000,
        preferredEmirate: 'Dubai',
        assignedStaffId: '',
        notes: '',
      });
    };
    if (!isAuthorizedAdmin) {
      setClients((prev) => [{ id, ...newClient }, ...prev]);
      resetForm();
      return;
    }
    try {
      await setDoc(doc(db, 'clients', id), {
        ...newClient,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      resetForm();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `clients/${id}`);
    }
  };

  const handleUpdateRequirement = async (
    reqId: string,
    updates: { status?: ClientRequirement['status']; assignedStaffId?: string },
  ) => {
    if (!isAuthorizedAdmin) {
      setRequirements((prev) =>
        prev.map((item) => (item.id === reqId ? { ...item, ...updates } : item)),
      );
      return;
    }
    try {
      await updateDoc(doc(db, 'requirements', reqId), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `requirements/${reqId}`);
    }
  };

  // --- Rental Contract & Renewal Actions ---
  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateValidDocId('contract');
    const newContract: Omit<RentalContract, 'id'> = {
      ejariNumber: contractForm.ejariNumber.trim().slice(0, 60),
      propertyTitle: contractForm.propertyTitle.trim().slice(0, 140),
      ownerName: contractForm.ownerName.trim().slice(0, 120),
      tenantName: contractForm.tenantName.trim().slice(0, 120),
      annualRentAed: Math.max(1000, Number(contractForm.annualRentAed)),
      securityDepositAed: Math.max(0, Number(contractForm.securityDepositAed) || 0),
      chequesCount: Math.min(12, Math.max(1, Number(contractForm.chequesCount) || 1)),
      startDate: contractForm.startDate.slice(0, 20),
      endDate: contractForm.endDate.slice(0, 20),
      status: contractForm.status,
      renewalCount: 0,
      renewalNotes: contractForm.renewalNotes.trim().slice(0, 800),
    };
    if (!isAuthorizedAdmin) {
      setContracts((prev) => [{ id, ...newContract }, ...prev]);
      setShowContractForm(false);
      return;
    }
    try {
      await setDoc(doc(db, 'contracts', id), {
        ...newContract,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setShowContractForm(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `contracts/${id}`);
    }
  };

  const handleRenewContract = async (c: RentalContract) => {
    const currentEnd = new Date(c.endDate);
    const nextStart = new Date(currentEnd.getTime() + 86400000);
    const nextEnd = new Date(nextStart);
    nextEnd.setFullYear(nextEnd.getFullYear() + 1);
    nextEnd.setDate(nextEnd.getDate() - 1);

    const renewedRent = Math.round(c.annualRentAed * 1.05); // 5% standard RERA renewal adjustment
    const nextCount = (c.renewalCount || 0) + 1;
    const renewalUpdate = {
      startDate: nextStart.toISOString().slice(0, 10),
      endDate: nextEnd.toISOString().slice(0, 10),
      annualRentAed: renewedRent,
      status: 'renewed' as const,
      renewalCount: nextCount,
      renewalNotes: `Renewed (#${nextCount}) on ${new Date().toISOString().slice(0, 10)} (+5% RERA index).`,
    };

    if (!isAuthorizedAdmin) {
      setContracts((prev) =>
        prev.map((item) => (item.id === c.id ? { ...item, ...renewalUpdate } : item)),
      );
      return;
    }

    try {
      await updateDoc(doc(db, 'contracts', c.id), {
        ...renewalUpdate,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contracts/${c.id}`);
    }
  };

  // --- Staff & Permissions Actions ---
  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateValidDocId('staff');
    const newStaff: Omit<StaffMember, 'id'> = {
      fullName: staffForm.fullName.trim().slice(0, 120),
      email: staffForm.email.trim().slice(0, 120),
      phone: staffForm.phone.trim().slice(0, 30),
      role: staffForm.role,
      assignedEmirate: staffForm.assignedEmirate.trim().slice(0, 60),
      reraOrnNumber: staffForm.reraOrnNumber.trim().slice(0, 40),
      active: true,
      canManageInventory: staffForm.canManageInventory,
      canManageClientsOwners: staffForm.canManageClientsOwners,
      canManageContracts: staffForm.canManageContracts,
      canManageStaff: staffForm.canManageStaff,
      canManageFinance: staffForm.canManageFinance,
    };
    const resetForm = () => {
      setShowStaffForm(false);
      setStaffForm({
        fullName: '',
        email: '',
        phone: '+971 50 ',
        role: 'agent',
        assignedEmirate: 'Dubai',
        reraOrnNumber: 'BRN-',
        canManageInventory: true,
        canManageClientsOwners: true,
        canManageContracts: false,
        canManageStaff: false,
        canManageFinance: false,
      });
    };
    if (!isAuthorizedAdmin) {
      setStaffList((prev) => [{ id, ...newStaff }, ...prev]);
      resetForm();
      return;
    }
    try {
      await setDoc(doc(db, 'staff', id), {
        ...newStaff,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      resetForm();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `staff/${id}`);
    }
  };

  const handleToggleStaffPermission = async (
    member: StaffMember,
    field:
      | 'active'
      | 'canManageInventory'
      | 'canManageClientsOwners'
      | 'canManageContracts'
      | 'canManageStaff'
      | 'canManageFinance',
  ) => {
    if (!isAuthorizedAdmin) {
      setStaffList((prev) =>
        prev.map((item) => (item.id === member.id ? { ...item, [field]: !member[field] } : item)),
      );
      return;
    }
    try {
      await updateDoc(doc(db, 'staff', member.id), {
        [field]: !member[field],
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `staff/${member.id}`);
    }
  };

  // --- Financial Transaction Actions ---
  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateValidDocId('tx');
    const newTx: Omit<FinancialTransaction, 'id'> = {
      type: txForm.type,
      category: txForm.category.trim().slice(0, 80),
      amountAed: Math.max(1, Number(txForm.amountAed)),
      date: txForm.date.slice(0, 20),
      propertyTitle: txForm.propertyTitle.trim().slice(0, 140),
      referenceNo: txForm.referenceNo.trim().slice(0, 60),
      paymentMethod: txForm.paymentMethod,
      description: txForm.description.trim().slice(0, 500),
    };
    if (!isAuthorizedAdmin) {
      setTransactions((prev) => [{ id, ...newTx }, ...prev]);
      setShowTxForm(false);
      return;
    }
    try {
      await setDoc(doc(db, 'transactions', id), {
        ...newTx,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setShowTxForm(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `transactions/${id}`);
    }
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'reports', label: t.tabs.reports, icon: BarChart3 },
    { id: 'inventories', label: t.tabs.inventories, icon: Building2 },
    { id: 'crm', label: t.tabs.crm, icon: Users },
    { id: 'contracts', label: t.tabs.contracts, icon: FileText },
    { id: 'staff', label: t.tabs.staff, icon: Shield },
    { id: 'finance', label: t.tabs.finance, icon: Wallet },
  ];

  return (
    <div className="flex-1 min-h-0 h-full overflow-hidden bg-[#0F1115] text-[#F9F7F3] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 h-full overflow-hidden bg-[#13161C] border-e border-[#222630] shrink-0">
        <div className="px-6 py-5 border-b border-[#222630] shrink-0">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="font-display text-xl font-semibold text-[#C5A059] hover:text-[#DFBE7B] transition-colors cursor-pointer text-start"
          >
            {translations[lang].brand}
          </button>
          <p className="text-xs text-[#8D8981] mt-0.5">{t.title}</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#C5A059]/15 text-[#C5A059]'
                    : 'text-[#B8B4AC] hover:bg-[#1B1F28] hover:text-[#F9F7F3]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#222630] space-y-2.5 shrink-0">
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedPortfolio}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#C5A059]/40 text-[#C5A059] text-xs font-medium hover:bg-[#C5A059]/10 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            <span>{seeding ? t.seeding : t.seedBtn}</span>
          </button>
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-[#8D8981] truncate max-w-[140px]">
              {user?.email || (isAr ? 'وصول إداري مباشر' : 'Direct Admin Access')}
            </span>
            {user && (
              <button
                type="button"
                onClick={() => signOutUser()}
                title={t.signOut}
                className="p-1.5 rounded-md text-[#9C978E] hover:text-[#F9F7F3] hover:bg-[#1E222B] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/70 flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 bg-[#13161C] border-e border-[#222630] h-full flex flex-col p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#222630]">
              <span className="font-display text-lg font-semibold text-[#C5A059]">
                {translations[lang].brand}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-[#B8B4AC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium ${
                      active ? 'bg-[#C5A059]/15 text-[#C5A059]' : 'text-[#B8B4AC]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <button
              type="button"
              disabled={seeding}
              onClick={() => {
                handleSeedPortfolio();
                setMobileMenuOpen(false);
              }}
              className="w-full mb-3 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-[#C5A059]/40 text-[#C5A059] text-xs font-medium"
            >
              <Database className="w-4 h-4" />
              <span>{seeding ? t.seeding : t.seedBtn}</span>
            </button>
            <button
              type="button"
              onClick={onBackToStorefront}
              className="w-full py-2.5 rounded-lg bg-[#1E222B] text-xs font-medium text-[#F9F7F3]"
            >
              {translations[lang].nav.backToStorefront}
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-[#222630] bg-[#13161C] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg border border-[#272B36] text-[#D8D3C8]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs sm:text-sm text-[#9C978E] truncate">
              {t.title} /{' '}
              <strong className="text-[#F9F7F3] font-medium">
                {navItems.find((n) => n.id === activeTab)?.label}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={onBackToStorefront}
            className="px-3.5 py-2 rounded-lg border border-[#2D313C] text-xs font-medium text-[#D8D3C8] hover:text-[#C5A059] hover:border-[#C5A059]/50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {translations[lang].nav.backToStorefront}
          </button>
        </header>

        <main className="flex-1 min-h-0 p-4 sm:p-6 lg:p-8 overflow-y-auto safe-pb">
          {/* 1. FINANCIAL PERFORMANCE REPORTS */}
          {activeTab === 'reports' && (
            <FinancialReportsTab
              transactions={transactions}
              properties={properties}
              contracts={contracts}
              lang={lang}
            />
          )}

          {/* 2. INVENTORY MANAGEMENT */}
          {activeTab === 'inventories' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                    {t.tabs.inventories}
                  </h2>
                  <p className="text-sm text-[#9C978E]">
                    {properties.length} {isAr ? 'عقار في قاعدة البيانات' : 'properties in live Firestore inventory'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPropForm((v) => !v)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs sm:text-sm font-semibold hover:bg-[#D4B06A] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isAr ? 'إضافة عقار جديد' : 'Add Property'}</span>
                </button>
              </div>

              {showPropForm && (
                <form
                  onSubmit={handleCreateProperty}
                  className="bg-[#161920] border border-[#2D313C] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  <input
                    required
                    placeholder="Title (English)"
                    value={propForm.titleEn}
                    onChange={(e) => setPropForm({ ...propForm, titleEn: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <input
                    required
                    placeholder="العنوان (بالعربية)"
                    value={propForm.titleAr}
                    onChange={(e) => setPropForm({ ...propForm, titleAr: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <select
                    value={propForm.emirate}
                    onChange={(e) => setPropForm({ ...propForm, emirate: e.target.value as Emirate })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  >
                    <option value="Dubai">Dubai</option>
                    <option value="Abu Dhabi">Abu Dhabi</option>
                    <option value="Sharjah">Sharjah</option>
                    <option value="Ras Al Khaimah">Ras Al Khaimah</option>
                  </select>
                  <input
                    required
                    placeholder="Community (EN)"
                    value={propForm.communityEn}
                    onChange={(e) => setPropForm({ ...propForm, communityEn: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <input
                    required
                    placeholder="المنطقة (AR)"
                    value={propForm.communityAr}
                    onChange={(e) => setPropForm({ ...propForm, communityAr: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <select
                    value={propForm.propertyType}
                    onChange={(e) =>
                      setPropForm({ ...propForm, propertyType: e.target.value as PropertyType })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  >
                    <option value="Villa">Villa</option>
                    <option value="Penthouse">Penthouse</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Mansion">Mansion</option>
                    <option value="Townhouse">Townhouse</option>
                    <option value="Commercial">Commercial</option>
                  </select>
                  <select
                    value={propForm.listingType}
                    onChange={(e) =>
                      setPropForm({ ...propForm, listingType: e.target.value as ListingType })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  >
                    <option value="sale">For Sale</option>
                    <option value="rent">For Rent (Annual)</option>
                  </select>
                  <input
                    type="number"
                    required
                    placeholder="Price AED"
                    value={propForm.priceAed}
                    onChange={(e) => setPropForm({ ...propForm, priceAed: Number(e.target.value) })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      placeholder="Beds"
                      value={propForm.bedrooms}
                      onChange={(e) => setPropForm({ ...propForm, bedrooms: Number(e.target.value) })}
                      className="px-2.5 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                    />
                    <input
                      type="number"
                      placeholder="Baths"
                      value={propForm.bathrooms}
                      onChange={(e) =>
                        setPropForm({ ...propForm, bathrooms: Number(e.target.value) })
                      }
                      className="px-2.5 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                    />
                    <input
                      type="number"
                      placeholder="Sqft"
                      value={propForm.areaSqft}
                      onChange={(e) => setPropForm({ ...propForm, areaSqft: Number(e.target.value) })}
                      className="px-2.5 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                    />
                  </div>
                  <select
                    value={propForm.tourPreset}
                    onChange={(e) =>
                      setPropForm({ ...propForm, tourPreset: e.target.value as TourPreset })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  >
                    <option value="palm_villa">3D Tour: Palm Beachfront Villa</option>
                    <option value="downtown_sky">3D Tour: Downtown Sky Residence</option>
                    <option value="saadiyat_majlis">3D Tour: Saadiyat Majlis Mansion</option>
                    <option value="marina_penthouse">3D Tour: Marina Sky Penthouse</option>
                    <option value="emirates_estate">3D Tour: Emirates Hills Estate</option>
                  </select>
                  <select
                    value={propForm.assignedStaffId}
                    onChange={(e) => {
                      const nextStaffId = e.target.value;
                      const matched = staffList.find((s) => s.id === nextStaffId);
                      setPropForm({
                        ...propForm,
                        assignedStaffId: nextStaffId,
                        uploadedByAgentName: matched
                          ? matched.fullName
                          : propForm.uploadedByAgentName,
                      });
                    }}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  >
                    <option value="">{isAr ? 'اختر المستشار...' : 'Assign Staff Advisor...'}</option>
                    {staffList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.fullName} ({s.role})
                      </option>
                    ))}
                  </select>
                  <input
                    placeholder={isAr ? 'اسم الوكيل (رافع العقار)' : 'Agent Name (Uploaded By)'}
                    value={propForm.uploadedByAgentName}
                    onChange={(e) =>
                      setPropForm({ ...propForm, uploadedByAgentName: e.target.value })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <label className="flex items-center gap-2 text-xs text-[#D8D3C8] px-2">
                    <input
                      type="checkbox"
                      checked={propForm.isInvestmentOpportunity}
                      onChange={(e) =>
                        setPropForm({ ...propForm, isInvestmentOpportunity: e.target.checked })
                      }
                    />
                    {isAr ? 'إدراج في أفضل الفرص الاستثمارية' : 'Feature in Best Investment Opportunities'}
                  </label>
                  <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowPropForm(false)}
                      className="px-4 py-2 rounded-lg border border-[#2D313C] text-xs text-[#B8B4AC] cursor-pointer"
                    >
                      {isAr ? 'إلغاء' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs font-semibold cursor-pointer"
                    >
                      {isAr ? 'حفظ العقار' : 'Save Property'}
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-[#161920] border border-[#272B36] rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#272B36] text-xs text-[#9C978E]">
                        <th className="text-start py-3 px-4 font-medium">{isAr ? 'العقار' : 'Residence'}</th>
                        <th className="text-start py-3 px-4 font-medium">{isAr ? 'الإمارة' : 'Emirate'}</th>
                        <th className="text-start py-3 px-4 font-medium">{isAr ? 'اسم الوكيل' : 'Agent Name'}</th>
                        <th className="text-end py-3 px-4 font-medium">{isAr ? 'السعر (درهم)' : 'Price (AED)'}</th>
                        <th className="text-start py-3 px-4 font-medium">{isAr ? 'الحالة' : 'Status'}</th>
                        <th className="text-center py-3 px-4 font-medium">{isAr ? 'فرصة استثمارية' : 'Investment'}</th>
                        <th className="text-end py-3 px-4 font-medium">{isAr ? 'إجراء' : 'Action'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222630]">
                      {properties.map((p) => {
                        const agentName =
                          p.uploadedByAgentName ||
                          staffList.find((s) => s.id === p.assignedStaffId)?.fullName ||
                          (isAr ? 'غير محدد' : 'Unassigned');

                        return (
                          <tr key={p.id} className="hover:bg-[#1B1F28]">
                            <td className="py-3 px-4">
                              <p className="font-medium text-[#F9F7F3]">
                                {isAr ? p.titleAr : p.titleEn}
                              </p>
                              <p className="text-xs text-[#8D8981]">
                                {isAr ? p.communityAr : p.communityEn} · {p.bedrooms} BD · {p.areaSqft.toLocaleString()} sq.ft
                              </p>
                            </td>
                            <td className="py-3 px-4 text-xs text-[#B8B4AC]">{p.emirate}</td>
                            <td className="py-3 px-4 text-xs text-[#D8D3C8] font-medium whitespace-nowrap">
                              {agentName}
                            </td>
                            <td className="py-3 px-4 text-end font-mono-num text-[#F9F7F3]">
                              {formatAed(p.priceAed, lang)}
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={p.status}
                                onChange={(e) =>
                                  handleUpdatePropertyStatus(p, e.target.value as PropertyStatus)
                                }
                                className="bg-[#0F1115] border border-[#2D313C] rounded-md px-2 py-1 text-xs text-[#D8D3C8]"
                              >
                                <option value="available">Available</option>
                                <option value="reserved">Reserved</option>
                                <option value="rented">Rented</option>
                                <option value="sold">Sold</option>
                              </select>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleInvestment(p)}
                                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                                  p.isInvestmentOpportunity
                                    ? 'bg-[#C5A059]/20 text-[#C5A059]'
                                    : 'bg-[#222630] text-[#8D8981]'
                                }`}
                              >
                                {p.isInvestmentOpportunity ? 'Featured' : 'Standard'}
                              </button>
                            </td>
                            <td className="py-3 px-4 text-end">
                              <button
                                type="button"
                                onClick={() => handleDeleteDoc('properties', p.id)}
                                className="p-1.5 text-[#9C978E] hover:text-red-400 cursor-pointer"
                                aria-label="Delete property"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {properties.length === 0 && (
                        <tr>
                          <td colSpan={7} className="py-10 text-center text-sm text-[#8D8981]">
                            {isAr
                              ? 'لا توجد عقارات مخزنة بعد. انقر على "تحميل بيانات المحفظة الإماراتية" أو أضف عقاراً جديداً.'
                              : 'No properties in Firestore yet. Click "Load Sample UAE Portfolio" in the sidebar or add a new property.'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3. OWNERS, CLIENTS & INCOMING REQUIREMENTS */}
          {activeTab === 'crm' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-1.5 p-1 bg-[#161920] border border-[#272B36] rounded-lg w-fit">
                  {(
                    [
                      ['requirements', isAr ? `طلبات العملاء (${requirements.length})` : `Client Requirements (${requirements.length})`],
                      ['owners', isAr ? `الملاك (${owners.length})` : `Owners (${owners.length})`],
                      ['clients', isAr ? `العملاء (${clients.length})` : `Clients (${clients.length})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCrmView(key)}
                      className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        crmView === key
                          ? 'bg-[#C5A059] text-[#0F1115]'
                          : 'text-[#B8B4AC] hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {crmView === 'owners' && (
                  <button
                    type="button"
                    onClick={() => setShowOwnerForm((v) => !v)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isAr ? 'إضافة مالك' : 'Add Owner'}</span>
                  </button>
                )}
                {crmView === 'clients' && (
                  <button
                    type="button"
                    onClick={() => setShowClientForm((v) => !v)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isAr ? 'إضافة عميل' : 'Add Client'}</span>
                  </button>
                )}
              </div>

              {/* Client Requirements Inbox */}
              {crmView === 'requirements' && (
                <div className="bg-[#161920] border border-[#272B36] rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-[#272B36] text-xs text-[#9C978E]">
                          <th className="text-start py-3 px-4">Client</th>
                          <th className="text-start py-3 px-4">Requirement</th>
                          <th className="text-end py-3 px-4">Budget (AED)</th>
                          <th className="text-start py-3 px-4">Assign Staff</th>
                          <th className="text-start py-3 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#222630]">
                        {requirements.map((r) => (
                          <tr key={r.id} className="hover:bg-[#1B1F28]">
                            <td className="py-3 px-4">
                              <p className="font-medium text-[#F9F7F3]">{r.clientName}</p>
                              <p className="text-xs text-[#8D8981] font-mono-num">
                                {r.phone} · {r.email}
                              </p>
                            </td>
                            <td className="py-3 px-4 text-xs text-[#D8D3C8]">
                              <span className="capitalize">{r.purpose}</span> · {r.propertyType} · {r.emirate}
                              {r.notes && <p className="text-[#8D8981] mt-0.5 max-w-xs truncate">{r.notes}</p>}
                            </td>
                            <td className="py-3 px-4 text-end font-mono-num text-[#C5A059]">
                              {formatAed(r.budgetAed, lang)}
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={r.assignedStaffId || ''}
                                onChange={(e) =>
                                  handleUpdateRequirement(r.id, { assignedStaffId: e.target.value })
                                }
                                className="bg-[#0F1115] border border-[#2D313C] rounded-md px-2 py-1 text-xs text-[#D8D3C8]"
                              >
                                <option value="">Unassigned</option>
                                {staffList.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.fullName}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={r.status}
                                onChange={(e) =>
                                  handleUpdateRequirement(r.id, {
                                    status: e.target.value as ClientRequirement['status'],
                                  })
                                }
                                className="bg-[#0F1115] border border-[#2D313C] rounded-md px-2 py-1 text-xs text-[#D8D3C8]"
                              >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="viewing_scheduled">Viewing Scheduled</option>
                                <option value="closed">Closed</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                        {requirements.length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-10 text-center text-sm text-[#8D8981]">
                              {isAr
                                ? 'ستظهر هنا جميع طلبات العملاء المسجلة من الصفحة الرئيسية.'
                                : 'Client requirements submitted from the main storefront will appear here in real time.'}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Owners Directory */}
              {crmView === 'owners' && (
                <>
                  {showOwnerForm && (
                    <form
                      onSubmit={handleCreateOwner}
                      className="bg-[#161920] border border-[#2D313C] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                    >
                      <input
                        required
                        placeholder="Owner Full Name"
                        value={ownerForm.fullName}
                        onChange={(e) => setOwnerForm({ ...ownerForm, fullName: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                      />
                      <input
                        required
                        placeholder="Phone (+971...)"
                        value={ownerForm.phone}
                        onChange={(e) => setOwnerForm({ ...ownerForm, phone: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                      />
                      <input
                        required
                        type="email"
                        placeholder="Email"
                        value={ownerForm.email}
                        onChange={(e) => setOwnerForm({ ...ownerForm, email: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                      />
                      <input
                        placeholder="Nationality"
                        value={ownerForm.nationality}
                        onChange={(e) => setOwnerForm({ ...ownerForm, nationality: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                      />
                      <input
                        placeholder="Emirates ID Reference"
                        value={ownerForm.emiratesIdRef}
                        onChange={(e) =>
                          setOwnerForm({ ...ownerForm, emiratesIdRef: e.target.value })
                        }
                        className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                      />
                      <input
                        placeholder="UAE Bank IBAN Ref"
                        value={ownerForm.bankIbanRef}
                        onChange={(e) => setOwnerForm({ ...ownerForm, bankIbanRef: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                      />
                      <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowOwnerForm(false)}
                          className="px-4 py-2 rounded-lg border border-[#2D313C] text-xs text-[#B8B4AC] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs font-semibold cursor-pointer"
                        >
                          Save Owner
                        </button>
                      </div>
                    </form>
                  )}
                  <div className="bg-[#161920] border border-[#272B36] rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-[#272B36] text-xs text-[#9C978E]">
                            <th className="text-start py-3 px-4">Owner Name</th>
                            <th className="text-start py-3 px-4">Contact</th>
                            <th className="text-start py-3 px-4">Emirates ID / IBAN</th>
                            <th className="text-end py-3 px-4">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#222630]">
                          {owners.map((o) => (
                            <tr key={o.id} className="hover:bg-[#1B1F28]">
                              <td className="py-3 px-4">
                                <p className="font-medium text-[#F9F7F3]">{o.fullName}</p>
                                <p className="text-xs text-[#8D8981]">{o.nationality}</p>
                              </td>
                              <td className="py-3 px-4 text-xs text-[#D8D3C8] font-mono-num">
                                <p>{o.phone}</p>
                                <p className="text-[#8D8981]">{o.email}</p>
                              </td>
                              <td className="py-3 px-4 text-xs font-mono-num text-[#B8B4AC]">
                                <p>{o.emiratesIdRef || '—'}</p>
                                <p className="text-[#7D7972]">{o.bankIbanRef || ''}</p>
                              </td>
                              <td className="py-3 px-4 text-end">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDoc('owners', o.id)}
                                  className="p-1.5 text-[#9C978E] hover:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {/* Clients Directory */}
              {crmView === 'clients' && (
                <>
                  {showClientForm && (
                    <form
                      onSubmit={handleCreateClient}
                      className="bg-[#161920] border border-[#2D313C] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                    >
                      <input
                        required
                        placeholder="Client Full Name"
                        value={clientForm.fullName}
                        onChange={(e) => setClientForm({ ...clientForm, fullName: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                      />
                      <input
                        required
                        placeholder="Phone (+971...)"
                        value={clientForm.phone}
                        onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                      />
                      <input
                        required
                        type="email"
                        placeholder="Email"
                        value={clientForm.email}
                        onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                      />
                      <select
                        value={clientForm.clientType}
                        onChange={(e) =>
                          setClientForm({
                            ...clientForm,
                            clientType: e.target.value as 'buyer' | 'tenant' | 'investor',
                          })
                        }
                        className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                      >
                        <option value="buyer">Buyer</option>
                        <option value="tenant">Tenant</option>
                        <option value="investor">Investor</option>
                      </select>
                      <input
                        type="number"
                        placeholder="Budget AED"
                        value={clientForm.budgetAed}
                        onChange={(e) =>
                          setClientForm({ ...clientForm, budgetAed: Number(e.target.value) })
                        }
                        className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                      />
                      <input
                        placeholder="Preferred Emirate"
                        value={clientForm.preferredEmirate}
                        onChange={(e) =>
                          setClientForm({ ...clientForm, preferredEmirate: e.target.value })
                        }
                        className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                      />
                      <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowClientForm(false)}
                          className="px-4 py-2 rounded-lg border border-[#2D313C] text-xs text-[#B8B4AC] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs font-semibold cursor-pointer"
                        >
                          Save Client
                        </button>
                      </div>
                    </form>
                  )}
                  <div className="bg-[#161920] border border-[#272B36] rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-[#272B36] text-xs text-[#9C978E]">
                            <th className="text-start py-3 px-4">Client</th>
                            <th className="text-start py-3 px-4">Category</th>
                            <th className="text-end py-3 px-4">Target Budget</th>
                            <th className="text-start py-3 px-4">Contact</th>
                            <th className="text-end py-3 px-4">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#222630]">
                          {clients.map((c) => (
                            <tr key={c.id} className="hover:bg-[#1B1F28]">
                              <td className="py-3 px-4">
                                <p className="font-medium text-[#F9F7F3]">{c.fullName}</p>
                                <p className="text-xs text-[#8D8981]">{c.preferredEmirate}</p>
                              </td>
                              <td className="py-3 px-4 text-xs capitalize text-[#C5A059]">
                                {c.clientType}
                              </td>
                              <td className="py-3 px-4 text-end font-mono-num text-[#F9F7F3]">
                                {c.budgetAed ? formatAed(c.budgetAed, lang) : '—'}
                              </td>
                              <td className="py-3 px-4 text-xs font-mono-num text-[#B8B4AC]">
                                <p>{c.phone}</p>
                                <p className="text-[#7D7972]">{c.email}</p>
                              </td>
                              <td className="py-3 px-4 text-end">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDoc('clients', c.id)}
                                  className="p-1.5 text-[#9C978E] hover:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* 4. RENTAL CONTRACTS & RENEWALS */}
          {activeTab === 'contracts' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                    {isAr ? 'عقود الإيجار وتحديثات التجديد (إيجاري / توثيق)' : 'Rental Contracts & Renewal Updates'}
                  </h2>
                  <p className="text-sm text-[#9C978E]">
                    {isAr
                      ? 'إدارة عقود الإيجار الإماراتية ومتابعة الشيكات وتجديدات مؤشر ريرا.'
                      : 'Manage Ejari & Tawtheeq lease agreements, cheque schedules, and one-click RERA renewals.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowContractForm((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isAr ? 'تسجيل عقد إيجار' : 'New Rental Contract'}</span>
                </button>
              </div>

              {showContractForm && (
                <form
                  onSubmit={handleCreateContract}
                  className="bg-[#161920] border border-[#2D313C] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  <input
                    required
                    placeholder="Ejari / Tawtheeq No."
                    value={contractForm.ejariNumber}
                    onChange={(e) =>
                      setContractForm({ ...contractForm, ejariNumber: e.target.value })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                  />
                  <input
                    required
                    placeholder="Property Title"
                    value={contractForm.propertyTitle}
                    onChange={(e) =>
                      setContractForm({ ...contractForm, propertyTitle: e.target.value })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <input
                    required
                    placeholder="Owner Name"
                    value={contractForm.ownerName}
                    onChange={(e) =>
                      setContractForm({ ...contractForm, ownerName: e.target.value })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <input
                    required
                    placeholder="Tenant Name"
                    value={contractForm.tenantName}
                    onChange={(e) =>
                      setContractForm({ ...contractForm, tenantName: e.target.value })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Annual Rent AED"
                    value={contractForm.annualRentAed}
                    onChange={(e) =>
                      setContractForm({ ...contractForm, annualRentAed: Number(e.target.value) })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                  />
                  <input
                    type="number"
                    min={1}
                    max={12}
                    placeholder="Cheques (1-12)"
                    value={contractForm.chequesCount}
                    onChange={(e) =>
                      setContractForm({ ...contractForm, chequesCount: Number(e.target.value) })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                  />
                  <input
                    type="date"
                    required
                    value={contractForm.startDate}
                    onChange={(e) =>
                      setContractForm({ ...contractForm, startDate: e.target.value })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                  />
                  <input
                    type="date"
                    required
                    value={contractForm.endDate}
                    onChange={(e) => setContractForm({ ...contractForm, endDate: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                  />
                  <select
                    value={contractForm.status}
                    onChange={(e) =>
                      setContractForm({
                        ...contractForm,
                        status: e.target.value as RentalContract['status'],
                      })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  >
                    <option value="active">Active</option>
                    <option value="expiring_soon">Expiring Soon</option>
                    <option value="renewal_pending">Renewal Pending</option>
                    <option value="renewed">Renewed</option>
                  </select>
                  <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowContractForm(false)}
                      className="px-4 py-2 rounded-lg border border-[#2D313C] text-xs text-[#B8B4AC] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs font-semibold cursor-pointer"
                    >
                      Save Contract
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-[#161920] border border-[#272B36] rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#272B36] text-xs text-[#9C978E]">
                        <th className="text-start py-3 px-4">Ejari / Property</th>
                        <th className="text-start py-3 px-4">Tenant / Owner</th>
                        <th className="text-end py-3 px-4">Annual Rent</th>
                        <th className="text-start py-3 px-4">Term & Status</th>
                        <th className="text-end py-3 px-4">Renewal Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222630]">
                      {contracts.map((ct) => (
                        <tr key={ct.id} className="hover:bg-[#1B1F28]">
                          <td className="py-3 px-4">
                            <p className="font-mono-num text-xs text-[#C5A059]">{ct.ejariNumber}</p>
                            <p className="font-medium text-[#F9F7F3] mt-0.5">{ct.propertyTitle}</p>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#D8D3C8]">
                            <p>Tenant: {ct.tenantName}</p>
                            <p className="text-[#8D8981]">Owner: {ct.ownerName}</p>
                          </td>
                          <td className="py-3 px-4 text-end font-mono-num">
                            <p className="text-[#F9F7F3] font-medium">
                              {formatAed(ct.annualRentAed, lang)}
                            </p>
                            <p className="text-xs text-[#8D8981]">{ct.chequesCount} cheques</p>
                          </td>
                          <td className="py-3 px-4 text-xs">
                            <p className="font-mono-num text-[#D8D3C8]">
                              {ct.startDate} → {ct.endDate}
                            </p>
                            <p
                              className={`mt-0.5 font-medium ${
                                ct.status === 'expiring_soon' || ct.status === 'renewal_pending'
                                  ? 'text-[#F59E0B]'
                                  : ct.status === 'terminated'
                                    ? 'text-red-400'
                                    : 'text-[#4ADE80]'
                              }`}
                            >
                              {ct.status.replace('_', ' ')}
                              {ct.renewalCount ? ` · Renewed ×${ct.renewalCount}` : ''}
                            </p>
                            {ct.renewalNotes && (
                              <p className="text-[11px] text-[#8D8981] mt-0.5 max-w-xs truncate">
                                {ct.renewalNotes}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-4 text-end">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleRenewContract(ct)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#C5A059]/20 text-[#C5A059] hover:bg-[#C5A059] hover:text-[#0F1115] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>{isAr ? 'تجديد (+12 شهر)' : 'Renew (+12m)'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDoc('contracts', ct.id)}
                                className="p-1.5 text-[#9C978E] hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 5. STAFF ASSIGNMENTS & PERMISSION SETTINGS */}
          {activeTab === 'staff' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                    {t.tabs.staff}
                  </h2>
                  <p className="text-sm text-[#9C978E]">
                    {isAr
                      ? 'إدارة بيانات الموظفين والمستشارين المعتمدين وصلاحيات الوصول لكل قسم.'
                      : 'Manage RERA advisors, emirate territory assignments, and granular role-based permission switches.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowStaffForm((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isAr ? 'إضافة موظف' : 'Add Staff Member'}</span>
                </button>
              </div>

              {showStaffForm && (
                <form
                  onSubmit={handleCreateStaff}
                  className="bg-[#161920] border border-[#2D313C] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  <input
                    required
                    placeholder="Full Name"
                    value={staffForm.fullName}
                    onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Corporate Email"
                    value={staffForm.email}
                    onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <input
                    placeholder="Mobile (+971...)"
                    value={staffForm.phone}
                    onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                  />
                  <select
                    value={staffForm.role}
                    onChange={(e) =>
                      setStaffForm({ ...staffForm, role: e.target.value as StaffMember['role'] })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  >
                    <option value="agent">Property Advisor (Agent)</option>
                    <option value="manager">Portfolio Manager</option>
                    <option value="accountant">Financial Accountant</option>
                    <option value="admin">Operations Admin</option>
                  </select>
                  <input
                    placeholder="Assigned Territory (e.g. Dubai)"
                    value={staffForm.assignedEmirate}
                    onChange={(e) =>
                      setStaffForm({ ...staffForm, assignedEmirate: e.target.value })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <input
                    placeholder="RERA BRN / ORN No."
                    value={staffForm.reraOrnNumber}
                    onChange={(e) => setStaffForm({ ...staffForm, reraOrnNumber: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                  />
                  <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowStaffForm(false)}
                      className="px-4 py-2 rounded-lg border border-[#2D313C] text-xs text-[#B8B4AC] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs font-semibold cursor-pointer"
                    >
                      Save Staff Member
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-[#161920] border border-[#272B36] rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#272B36] text-xs text-[#9C978E]">
                        <th className="text-start py-3 px-4">Staff / RERA</th>
                        <th className="text-start py-3 px-4">Role & Territory</th>
                        <th className="text-center py-3 px-2">Inventory</th>
                        <th className="text-center py-3 px-2">CRM</th>
                        <th className="text-center py-3 px-2">Contracts</th>
                        <th className="text-center py-3 px-2">Finance</th>
                        <th className="text-center py-3 px-2">Staff</th>
                        <th className="text-end py-3 px-4">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222630]">
                      {staffList.map((s) => (
                        <tr key={s.id} className="hover:bg-[#1B1F28]">
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#F9F7F3]">{s.fullName}</p>
                            <p className="text-xs text-[#8D8981] font-mono-num">
                              {s.email} · {s.reraOrnNumber || '—'}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-xs">
                            <p className="capitalize text-[#C5A059] font-medium">{s.role}</p>
                            <p className="text-[#8D8981]">{s.assignedEmirate || 'UAE'}</p>
                          </td>
                          {(
                            [
                              'canManageInventory',
                              'canManageClientsOwners',
                              'canManageContracts',
                              'canManageFinance',
                              'canManageStaff',
                            ] as const
                          ).map((perm) => (
                            <td key={perm} className="py-3 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleStaffPermission(s, perm)}
                                className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                                  s[perm] ? 'bg-[#C5A059]' : 'bg-[#2A2E3A]'
                                }`}
                                aria-label={`Toggle ${perm}`}
                              >
                                <span
                                  className={`block w-3.5 h-3.5 rounded-full bg-[#0F1115] transition-transform mx-0.5 ${
                                    s[perm] ? 'translate-x-5' : 'translate-x-0'
                                  }`}
                                />
                              </button>
                            </td>
                          ))}
                          <td className="py-3 px-4 text-end">
                            <button
                              type="button"
                              onClick={() => handleDeleteDoc('staff', s.id)}
                              className="p-1.5 text-[#9C978E] hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 6. INCOME & EXPENSES LEDGER */}
          {activeTab === 'finance' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                    {t.tabs.finance}
                  </h2>
                  <p className="text-sm text-[#9C978E]">
                    {isAr
                      ? 'سجل العمولات العقارية وإيرادات الإدارة والمصروفات التشغيلية بالدرهم الإماراتي.'
                      : 'Record brokerage commissions, management fees, and operating expenses feeding live financial reports.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTxForm((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isAr ? 'تسجيل معاملة مالية' : 'Record Transaction'}</span>
                </button>
              </div>

              {showTxForm && (
                <form
                  onSubmit={handleCreateTransaction}
                  className="bg-[#161920] border border-[#2D313C] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  <select
                    value={txForm.type}
                    onChange={(e) =>
                      setTxForm({ ...txForm, type: e.target.value as 'income' | 'expense' })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  >
                    <option value="income">Income (Revenue)</option>
                    <option value="expense">Expense (Cost)</option>
                  </select>
                  <input
                    required
                    placeholder="Category (e.g. Sales Commission)"
                    value={txForm.category}
                    onChange={(e) => setTxForm({ ...txForm, category: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <input
                    type="number"
                    required
                    min={1}
                    placeholder="Amount (AED)"
                    value={txForm.amountAed}
                    onChange={(e) => setTxForm({ ...txForm, amountAed: Number(e.target.value) })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                  />
                  <input
                    type="date"
                    required
                    value={txForm.date}
                    onChange={(e) => setTxForm({ ...txForm, date: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm font-mono-num"
                  />
                  <select
                    value={txForm.paymentMethod}
                    onChange={(e) =>
                      setTxForm({
                        ...txForm,
                        paymentMethod: e.target.value as FinancialTransaction['paymentMethod'],
                      })
                    }
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Escrow">DLD Escrow</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Card">Card</option>
                    <option value="Cash">Cash</option>
                  </select>
                  <input
                    placeholder="Property Reference (Optional)"
                    value={txForm.propertyTitle}
                    onChange={(e) => setTxForm({ ...txForm, propertyTitle: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <input
                    placeholder="Notes / Description"
                    value={txForm.description}
                    onChange={(e) => setTxForm({ ...txForm, description: e.target.value })}
                    className="sm:col-span-2 lg:col-span-3 px-3 py-2 rounded-lg bg-[#0F1115] border border-[#2D313C] text-sm"
                  />
                  <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowTxForm(false)}
                      className="px-4 py-2 rounded-lg border border-[#2D313C] text-xs text-[#B8B4AC] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg bg-[#C5A059] text-[#0F1115] text-xs font-semibold cursor-pointer"
                    >
                      Save Entry
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-[#161920] border border-[#272B36] rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#272B36] text-xs text-[#9C978E]">
                        <th className="text-start py-3 px-4">Date</th>
                        <th className="text-start py-3 px-4">Type & Category</th>
                        <th className="text-start py-3 px-4">Property / Ref</th>
                        <th className="text-end py-3 px-4">Amount (AED)</th>
                        <th className="text-end py-3 px-4">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222630]">
                      {[...transactions]
                        .sort((a, b) => b.date.localeCompare(a.date))
                        .map((tx) => (
                          <tr key={tx.id} className="hover:bg-[#1B1F28]">
                            <td className="py-3 px-4 font-mono-num text-xs text-[#B8B4AC]">
                              {tx.date}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`text-xs font-semibold uppercase ${
                                  tx.type === 'income' ? 'text-[#4ADE80]' : 'text-[#F59E0B]'
                                }`}
                              >
                                {tx.type}
                              </span>
                              <span className="text-[#8D8981] mx-1.5">·</span>
                              <span className="text-[#F9F7F3]">{tx.category}</span>
                              {tx.description && (
                                <p className="text-xs text-[#8D8981] mt-0.5">{tx.description}</p>
                              )}
                            </td>
                            <td className="py-3 px-4 text-xs text-[#B8B4AC]">
                              <p>{tx.propertyTitle || 'General Agency'}</p>
                              <p className="text-[#7D7972] font-mono-num">
                                {tx.paymentMethod} {tx.referenceNo ? `· ${tx.referenceNo}` : ''}
                              </p>
                            </td>
                            <td
                              className={`py-3 px-4 text-end font-mono-num font-semibold ${
                                tx.type === 'income' ? 'text-[#4ADE80]' : 'text-[#F59E0B]'
                              }`}
                            >
                              {tx.type === 'income' ? '+' : '-'}
                              {formatAed(tx.amountAed, lang)}
                            </td>
                            <td className="py-3 px-4 text-end">
                              <button
                                type="button"
                                onClick={() => handleDeleteDoc('transactions', tx.id)}
                                className="p-1.5 text-[#9C978E] hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
