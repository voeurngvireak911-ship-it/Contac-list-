export type Language = 'en' | 'km';

export interface Translations {
  nav: {
    directory: string;
    addContact: string;
    dashboard: string;
    settings: string;
    categories: string;
    exportExcel: string;
    newContact: string;
    signIn: string;
    signingIn: string;
    alertsAria: (count: number) => string;
    toggleDarkMode: string;
    toggleLightMode: string;
  };
  auth: {
    initializing: string;
    eyebrow: string;
    heroTitle: string;
    heroDescription: string;
    continueGoogle: string;
    connectingGoogle: string;
    schemaTitle: string;
    schemaSubtitle: string;
    fieldNameTitle: string;
    fieldNameDesc: string;
    fieldPhoneTitle: string;
    fieldPhoneDesc: string;
    fieldLocationTitle: string;
    fieldLocationDesc: string;
    fieldCategoryTitle: string;
    fieldCategoryDesc: string;
    signedInFallback: string;
    signOut: string;
  };
  form: {
    newHeading: string;
    editHeading: string;
    newSubtitle: string;
    editSubtitlePrefix: string;
    cancel: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    hasTelegramLabel: string;
    locationLabel: string;
    locationSelectPlaceholder: string;
    customLocationOption: string;
    locationPlaceholder: string;
    categoryLabel: string;
    categoryPlaceholder: string;
    quickCategoryAria: string;
    itemLabel: string;
    itemPlaceholder: string;
    quickItemAria: string;
    notesLabel: string;
    optionalTag: string;
    notesPlaceholder: string;
    statusLabel: string;
    statusNew: string;
    statusFollowUp: string;
    statusOldCustomer: string;
    getReadyLabel: string;
    lastContactedLabel: string;
    lastContactedHint: string;
    saveButton: string;
    savingButton: string;
    updateButton: string;
    updatingButton: string;
    savedMessage: string;
    updatedMessage: string;
    genericSaveError: string;
    presetCategories: readonly string[];
    presetItems: readonly string[];
    presetLocations: readonly string[];
  };
  validation: {
    nameRequired: string;
    nameMax: (max: number) => string;
    phoneMin: string;
    phonePattern: string;
    locationRequired: string;
    locationMax: (max: number) => string;
    categoryRequired: string;
    categoryMax: (max: number) => string;
    itemMax: (max: number) => string;
    notesMax: (max: number) => string;
    dateInvalid: string;
  };
  saleValidation: {
    productRequired: string;
    productMax: (max: number) => string;
    quantityMin: string;
    quantityMax: string;
    priceMin: string;
    priceMax: string;
    customerMax: (max: number) => string;
    locationRequired: string;
    locationMax: (max: number) => string;
    categoryRequired: string;
    categoryMax: (max: number) => string;
    dateInvalid: string;
    notesMax: (max: number) => string;
  };
  directory: {
    savedContacts: string;
    categories: string;
    locations: string;
    exportExcel: string;
    heading: string;
    locationFilterLabel: string;
    allLocations: string;
    itemFilterLabel: string;
    allItems: string;
    sortBy: string;
    sortRecent: string;
    sortName: string;
    sortLocation: string;
    sortCategory: string;
    sortItem: string;
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    filterGroupAria: string;
    itemFilterGroupAria: string;
    all: string;
    loadingAria: string;
    emptyTitle: string;
    emptyDesc: string;
    addFirstButton: string;
    filteredEmptyTitle: string;
    filteredEmptyDesc: string;
    clearFilters: string;
    colName: string;
    colPhone: string;
    colLocation: string;
    colCategory: string;
    colItem: string;
    colStatus: string;
    colGetReady: string;
    colActions: string;
    statusFilterLabel: string;
    statusFilterGroupAria: string;
    filterStatusAll: string;
    filterNew: string;
    filterFollowUp: string;
    filterOldCustomer: string;
    filter14DaysAlert: string;
    filterGetReady: string;
    alert14DaysTitle: string;
    alert14DaysDesc: (count: number) => string;
    view14DaysAlert: string;
    due5DaysBadge: (days: number) => string;
    dueAlertBadge: (days: number) => string;
    lastContactPrefix: string;
    daysAgo: (days: number) => string;
    todayWord: string;
    markContactedButton: string;
    getReadyCheckedLabel: string;
    getReadyUncheckedLabel: string;
    toggleGetReadyAria: (name: string) => string;
    changeStatusAria: (name: string, statusLabel: string) => string;
    callTitle: string;
    callButton: string;
    telegramButton: string;
    openTelegramTitle: string;
    openTelegramAria: (name: string) => string;
    copyPhoneAria: (name: string) => string;
    copyPhoneTitle: string;
    openMapsTitle: (location: string) => string;
    confirmDelete: string;
    deleting: string;
    cancelDelete: string;
    editAria: (name: string) => string;
    editTitle: string;
    deleteAria: (name: string) => string;
    deleteTitle: string;
    excelSheetName: string;
    excelHeaders: [string, string, string, string, string, string, string, string, string];
  };
  sales: {
    kpiRevenue: string;
    kpiUnits: string;
    kpiOrders: string;
    kpiAverage: string;
    formTitleNew: string;
    formTitleEdit: string;
    formSubtitle: string;
    prefillLabel: string;
    prefillPlaceholder: string;
    productLabel: string;
    productPlaceholder: string;
    quantityLabel: string;
    unitPriceLabel: string;
    unitPriceLabelKhr: string;
    currencyUsd: string;
    currencyKhr: string;
    displayCurrencyLabel: string;
    exchangeRateLabel: string;
    computedTotalLabel: string;
    customerLabel: string;
    customerPlaceholder: string;
    locationLabel: string;
    categoryLabel: string;
    dateLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitNew: string;
    submittingNew: string;
    submitEdit: string;
    submittingEdit: string;
    savedMessage: string;
    updatedMessage: string;
    genericSaveError: string;
    filterAllTime: string;
    filterThisMonth: string;
    filterToday: string;
    allLocations: string;
    allCategories: string;
    exportExcel: string;
    exportPdf: string;
    exportingPdf: string;
    productBreakdownTitle: string;
    productBreakdownSubtitle: string;
    colProduct: string;
    colOrders: string;
    colUnits: string;
    colShare: string;
    colRevenue: string;
    byLocationTitle: string;
    byCategoryTitle: string;
    transactionsTitle: string;
    colDate: string;
    colCustomer: string;
    colQty: string;
    colUnitPrice: string;
    colTotal: string;
    colActions: string;
    emptyTitle: string;
    emptyDesc: string;
    filteredEmptyTitle: string;
    filteredEmptyDesc: string;
    clearFilters: string;
    excelSheetName: string;
    excelHeaders: [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    donutTitle: string;
    donutSubtitle: string;
    donutBadge: string;
    donutTotalLabel: string;
    donutHoverHint: string;
    tabCategory: string;
    tabLocation: string;
    tabCustomer: string;
    tabProducts: string;
    distinctCount: (count: number, label: string) => string;
    dimLabels: {
      category: string;
      location: string;
      customer: string;
      products: string;
    };
    itemPrefix: {
      category: string;
      location: string;
      customer: string;
      products: string;
    };
    qtyLabel: string;
    unitsWord: string;
    ordersWord: string;
    walkInCustomer: string;
  };
  language: {
    label: string;
    english: string;
    khmer: string;
  };
  pages: {
    addTab: string;
    directoryTab: string;
    dashboardTab: string;
    settingsTab: string;
    overviewTitle: string;
    overviewSubtitle: string;
    openDirectoryButton: string;
    recentTitle: string;
    backToDirectory: string;
  };
  settingsValidation: {
    displayNameRequired: string;
    displayNameMax: (max: number) => string;
    phoneInvalid: string;
    locationMax: (max: number) => string;
    exchangeRateInvalid: string;
  };
  settings: {
    title: string;
    subtitle: string;
    accountSectionTitle: string;
    accountSectionSubtitle: string;
    verifiedBadge: string;
    switchAccountButton: string;
    switchingAccount: string;
    signOutButton: string;
    profileSectionTitle: string;
    profileSectionSubtitle: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    businessPhoneLabel: string;
    businessPhonePlaceholder: string;
    defaultLocationLabel: string;
    noDefaultLocation: string;
    preferencesSectionTitle: string;
    preferencesSectionSubtitle: string;
    languageLabel: string;
    currencyLabel: string;
    exchangeRateLabel: string;
    saveButton: string;
    savingButton: string;
    savedMessage: string;
    resetDefaultsButton: string;
    genericSaveError: string;
    summaryCardTitle: string;
    summaryContactsLabel: string;
    summarySalesLabel: string;
    themeLabel: string;
    themeLight: string;
    themeDark: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    nav: {
      directory: 'Directory',
      addContact: 'Add Contact',
      dashboard: 'Sales Dashboard',
      settings: 'Settings',
      categories: 'Categories',
      exportExcel: 'Export Excel',
      newContact: 'New Contact',
      signIn: 'Sign In',
      signingIn: 'Signing in...',
      alertsAria: (count) =>
        count > 0
          ? `${count} contacts need 14-day follow-up`
          : 'No 14-day follow-up alerts',
      toggleDarkMode: 'Switch to dark mode',
      toggleLightMode: 'Switch to light mode',
    },
    auth: {
      initializing: 'Initializing workspace...',
      eyebrow: 'Personal Contact & Location Ledger',
      heroTitle: 'Organize every contact, phone number, location, and category in one place.',
      heroDescription:
        'Sign in with Google to create your private contact directory. Add entries with structured phone numbers, map-linked locations, items, and product sales analytics with instant search and Excel export.',
      continueGoogle: 'Continue with Google',
      connectingGoogle: 'Connecting to Google...',
      schemaTitle: 'Structured Record Fields',
      schemaSubtitle: 'Every saved entry captures core attributes for fast lookup.',
      fieldNameTitle: 'Contact Name',
      fieldNameDesc: 'Full name, team member, or business title up to 100 characters.',
      fieldPhoneTitle: 'Phone Number',
      fieldPhoneDesc: 'Monospace tabular formatting with direct Call and Telegram buttons.',
      fieldLocationTitle: 'Location Select & Address',
      fieldLocationDesc: 'Quick-select city or province with direct map lookup and filtering.',
      fieldCategoryTitle: 'Category, Item & Sales Dashboard',
      fieldCategoryDesc:
        'Track items by category and analyze total product sales revenue and units.',
      signedInFallback: 'Signed in account',
      signOut: 'Sign out',
    },
    form: {
      newHeading: 'New Contact Entry',
      editHeading: 'Edit Contact',
      newSubtitle: 'Enter contact name, phone number, location, category, and item.',
      editSubtitlePrefix: 'Updating',
      cancel: 'Cancel',
      nameLabel: 'Contact Name',
      namePlaceholder: 'e.g. Elena Vance or Harbor Logistics',
      phoneLabel: 'Phone Number',
      phonePlaceholder: 'e.g. +1 (415) 890-2410',
      hasTelegramLabel: 'This phone number has Telegram',
      locationLabel: 'Location',
      locationSelectPlaceholder: 'Select a location...',
      customLocationOption: 'Custom location (type below)',
      locationPlaceholder: 'e.g. 420 Market St, San Francisco, CA',
      categoryLabel: 'Category',
      categoryPlaceholder: 'Pick below or type custom category',
      quickCategoryAria: 'Quick category selection',
      itemLabel: 'Item',
      itemPlaceholder: 'Pick below or type custom item',
      quickItemAria: 'Quick item selection',
      notesLabel: 'Notes',
      optionalTag: '(optional)',
      notesPlaceholder: 'Gate code, office hours, or role',
      statusLabel: 'Customer Status',
      statusNew: 'New Contact',
      statusFollowUp: 'Follow-Up',
      statusOldCustomer: 'Old Customer',
      getReadyLabel: 'Get Ready (Customer ready for follow-up)',
      lastContactedLabel: 'Last Contact Date',
      lastContactedHint: 'Turns yellow every 5 days until Get Ready, Call, or Telegram is clicked; 14-day alert triggers at 14 days.',
      saveButton: 'Save Contact',
      savingButton: 'Saving...',
      updateButton: 'Update Contact',
      updatingButton: 'Updating...',
      savedMessage: 'Contact saved to directory.',
      updatedMessage: 'Contact updated.',
      genericSaveError: 'Unable to save contact. Please try again.',
      presetCategories: ['Client'],
      presetItems: [
        'Machinery & Spare Parts',
        'Chemical Fertilizers & Agrochemicals',
        'Compost Fertilizers',
        'Raw Material & Harvests',
        'Animal Feed & Veterinary',
        'Mushroom Supplies',
        'Sugar',
      ],
      presetLocations: [
        'Phnom Penh',
        'Banteay Meanchey',
        'Battambang',
        'Kampong Cham',
        'Kampong Chhnang',
        'Kampong Speu',
        'Kampong Thom',
        'Kampot',
        'Kandal',
        'Kep',
        'Koh Kong',
        'Kratie',
        'Mondulkiri',
        'Oddar Meanchey',
        'Pailin',
        'Sihanoukville',
        'Preah Vihear',
        'Prey Veng',
        'Pursat',
        'Ratanakiri',
        'Siem Reap',
        'Stung Treng',
        'Svay Rieng',
        'Takeo',
        'Tboung Khmum',
      ],
    },
    validation: {
      nameRequired: 'Contact name is required.',
      nameMax: (max) => `Contact name must be ${max} characters or fewer.`,
      phoneMin: 'Enter a valid phone number (at least 3 characters).',
      phonePattern: 'Use only digits, spaces, +, -, ., or parentheses.',
      locationRequired: 'Location is required.',
      locationMax: (max) => `Location must be ${max} characters or fewer.`,
      categoryRequired: 'Select or enter a category.',
      categoryMax: (max) => `Category must be ${max} characters or fewer.`,
      itemMax: (max) => `Item must be ${max} characters or fewer.`,
      notesMax: (max) => `Notes must be ${max} characters or fewer.`,
      dateInvalid: 'Choose a valid last contact date.',
    },
    saleValidation: {
      productRequired: 'Product name is required.',
      productMax: (max) => `Product name must be ${max} characters or fewer.`,
      quantityMin: 'Quantity must be at least 1.',
      quantityMax: 'Quantity cannot exceed 1,000,000.',
      priceMin: 'Unit price cannot be negative.',
      priceMax: 'Unit price exceeds maximum allowed value.',
      customerMax: (max) => `Customer name must be ${max} characters or fewer.`,
      locationRequired: 'Select a location.',
      locationMax: (max) => `Location must be ${max} characters or fewer.`,
      categoryRequired: 'Select or enter a category.',
      categoryMax: (max) => `Category must be ${max} characters or fewer.`,
      dateInvalid: 'Choose a valid sale date.',
      notesMax: (max) => `Notes must be ${max} characters or fewer.`,
    },
    directory: {
      savedContacts: 'Saved Contacts',
      categories: 'Categories',
      locations: 'Locations',
      exportExcel: 'Export Excel',
      heading: 'Contact Directory',
      locationFilterLabel: 'Location',
      allLocations: 'All Locations',
      itemFilterLabel: 'Item',
      allItems: 'All Items',
      sortBy: 'Sort by',
      sortRecent: 'Recently Added',
      sortName: 'Name (A–Z)',
      sortLocation: 'Location (A–Z)',
      sortCategory: 'Category (A–Z)',
      sortItem: 'Item (A–Z)',
      searchPlaceholder: 'Search by name, phone, location, category, or item...',
      searchAria: 'Search contacts',
      clearSearchAria: 'Clear search',
      filterGroupAria: 'Filter contacts by category',
      itemFilterGroupAria: 'Filter contacts by item',
      all: 'All',
      loadingAria: 'Loading contacts',
      emptyTitle: 'No contacts saved yet',
      emptyDesc:
        'Add a contact name, phone number, location, category, and item using the form to start building your directory.',
      addFirstButton: 'Add First Contact',
      filteredEmptyTitle: 'No matching contacts',
      filteredEmptyDesc:
        'No entries match your current search, location, item, or category filter.',
      clearFilters: 'Clear filters',
      colName: 'Contact Name',
      colPhone: 'Phone Number',
      colLocation: 'Location',
      colCategory: 'Category',
      colItem: 'Item',
      colStatus: 'Status',
      colGetReady: 'Get Ready',
      colActions: 'Actions',
      statusFilterLabel: 'Status & Alerts',
      statusFilterGroupAria: 'Filter contacts by status, 14-day alert, or Get Ready',
      filterStatusAll: 'All Statuses',
      filterNew: 'New Contact',
      filterFollowUp: 'Follow-Up',
      filterOldCustomer: 'Old Customer',
      filter14DaysAlert: '14-Day Alert',
      filterGetReady: 'Get Ready',
      alert14DaysTitle: '14-Day Contact Notification Alert',
      alert14DaysDesc: (count) =>
        `${count} ${count === 1 ? 'contact has' : 'contacts have'} reached 14+ days since last contact and need a follow-up.`,
      view14DaysAlert: 'Show Due Contacts',
      due5DaysBadge: (days) => `5d+ (${days}d)`,
      dueAlertBadge: (days) => `14d+ Alert (${days}d)`,
      lastContactPrefix: 'Last:',
      daysAgo: (days) => `${days}d ago`,
      todayWord: 'Today',
      markContactedButton: 'Contacted Today',
      getReadyCheckedLabel: 'Ready',
      getReadyUncheckedLabel: 'Get Ready',
      toggleGetReadyAria: (name) => `Toggle Get Ready follow-up check for ${name}`,
      changeStatusAria: (name, statusLabel) => `Set ${name} status to ${statusLabel}`,
      callTitle: 'Call phone number',
      callButton: 'Call',
      telegramButton: 'Telegram',
      openTelegramTitle: 'Open Telegram',
      openTelegramAria: (name) => `Open Telegram for ${name}`,
      copyPhoneAria: (name) => `Copy phone number for ${name}`,
      copyPhoneTitle: 'Copy phone number',
      openMapsTitle: (location) => `Open ${location} in Maps`,
      confirmDelete: 'Confirm',
      deleting: 'Deleting...',
      cancelDelete: 'Cancel',
      editAria: (name) => `Edit ${name}`,
      editTitle: 'Edit contact',
      deleteAria: (name) => `Delete ${name}`,
      deleteTitle: 'Delete contact',
      excelSheetName: 'Contacts',
      excelHeaders: [
        'Name',
        'Phone Number',
        'Location',
        'Category',
        'Item',
        'Status',
        'Get Ready',
        'Last Contact Date',
        'Notes',
      ],
    },
    sales: {
      kpiRevenue: 'Total Product Sales',
      kpiUnits: 'Total Units Sold',
      kpiOrders: 'Orders Recorded',
      kpiAverage: 'Avg Order Value',
      formTitleNew: 'Record Product Sale',
      formTitleEdit: 'Edit Sale Record',
      formSubtitle: 'Log a sold product with quantity, price, location, and category.',
      prefillLabel: 'Quick-fill from Contact',
      prefillPlaceholder: 'Select a contact (optional)...',
      productLabel: 'Product / Item',
      productPlaceholder: 'e.g. Coffee Beans 1kg',
      quantityLabel: 'Quantity',
      unitPriceLabel: 'Unit Price ($)',
      unitPriceLabelKhr: 'Unit Price (៛)',
      currencyUsd: '$ USD',
      currencyKhr: '៛ KHR',
      displayCurrencyLabel: 'Display Currency',
      exchangeRateLabel: 'Exchange Rate ($1 =)',
      computedTotalLabel: 'Total Sale Amount',
      customerLabel: 'Customer Name',
      customerPlaceholder: 'Optional buyer name',
      locationLabel: 'Location',
      categoryLabel: 'Category',
      dateLabel: 'Sale Date',
      notesLabel: 'Notes',
      notesPlaceholder: 'Invoice #, payment method, or remark',
      submitNew: 'Save Product Sale',
      submittingNew: 'Saving...',
      submitEdit: 'Update Sale',
      submittingEdit: 'Updating...',
      savedMessage: 'Product sale recorded.',
      updatedMessage: 'Sale record updated.',
      genericSaveError: 'Unable to save sale. Please try again.',
      filterAllTime: 'All Time',
      filterThisMonth: 'This Month',
      filterToday: 'Today',
      allLocations: 'All Locations',
      allCategories: 'All Categories',
      exportExcel: 'Download Excel',
      exportPdf: 'Download PDF',
      exportingPdf: 'Creating PDF...',
      productBreakdownTitle: 'Total Sales by Product',
      productBreakdownSubtitle: 'Ranked by total sales revenue across matching records.',
      colProduct: 'Product',
      colOrders: 'Orders',
      colUnits: 'Units Sold',
      colShare: 'Revenue Share',
      colRevenue: 'Total Sales',
      byLocationTitle: 'Sales by Location',
      byCategoryTitle: 'Sales by Category',
      transactionsTitle: 'Sale Transactions',
      colDate: 'Date',
      colCustomer: 'Customer',
      colQty: 'Qty',
      colUnitPrice: 'Unit Price',
      colTotal: 'Total',
      colActions: 'Actions',
      emptyTitle: 'No product sales recorded yet',
      emptyDesc:
        'Use the form on the left to record your first product sale and track total revenue, units sold, and top products.',
      filteredEmptyTitle: 'No matching sale records',
      filteredEmptyDesc: 'Try adjusting the date range, location, or category filter.',
      clearFilters: 'Clear filters',
      excelSheetName: 'Product Sales',
      excelHeaders: [
        'Date',
        'Product',
        'Quantity',
        'Unit Price ($)',
        'Total Amount ($)',
        'Unit Price (៛)',
        'Total Amount (៛)',
        'Customer',
        'Location',
        'Category',
        'Notes',
      ],
      donutTitle: 'Circle % Donut Chart',
      donutSubtitle: 'Percentage breakdown (%) by Category, Location, Customer, and Products',
      donutBadge: '100% PERCENTAGE',
      donutTotalLabel: 'TOTAL',
      donutHoverHint: 'Hover over the chart to inspect detailed percentage (%)',
      tabCategory: 'Category',
      tabLocation: 'Location',
      tabCustomer: 'Customer',
      tabProducts: 'Products',
      distinctCount: (count, label) => `${count} distinct ${label}`,
      dimLabels: {
        category: 'categories',
        location: 'locations',
        customer: 'customers',
        products: 'products',
      },
      itemPrefix: {
        category: 'Category',
        location: 'Location',
        customer: 'Customer',
        products: 'Product',
      },
      qtyLabel: 'Qty',
      unitsWord: 'units',
      ordersWord: 'orders',
      walkInCustomer: 'Walk-in / General',
    },
    language: {
      label: 'Language',
      english: 'English',
      khmer: 'ខ្មែរ',
    },
    pages: {
      addTab: 'Add Contact',
      directoryTab: 'Contact Directory',
      dashboardTab: 'Sales Dashboard',
      settingsTab: 'Settings',
      overviewTitle: 'Directory Summary',
      overviewSubtitle: 'View, search, filter, and manage all saved contacts on the directory page.',
      openDirectoryButton: 'Open Contact Directory',
      recentTitle: 'Recently Saved',
      backToDirectory: 'Back to Directory',
    },
    settingsValidation: {
      displayNameRequired: 'Display name is required.',
      displayNameMax: (max) => `Display name must be ${max} characters or fewer.`,
      phoneInvalid: 'Enter a valid phone number (at least 3 digits) or leave blank.',
      locationMax: (max) => `Default location must be ${max} characters or fewer.`,
      exchangeRateInvalid: 'Exchange rate must be between 100 and 100,000 ៛.',
    },
    settings: {
      title: 'Account Settings',
      subtitle: 'Manage your Google account, business display info, default province, language, and currency preferences.',
      accountSectionTitle: 'Google Account & Session',
      accountSectionSubtitle: 'Your contacts, sales, and settings are privately synced to this account.',
      verifiedBadge: 'Verified Google Account',
      switchAccountButton: 'Switch Google Account',
      switchingAccount: 'Switching account...',
      signOutButton: 'Sign Out',
      profileSectionTitle: 'Profile & Defaults',
      profileSectionSubtitle: 'Used on exported sales reports and prefilled in new contact and sale forms.',
      displayNameLabel: 'Display / Business Name',
      displayNamePlaceholder: 'e.g. Dara Agro Supply',
      businessPhoneLabel: 'Business Phone',
      businessPhonePlaceholder: 'e.g. +855 12 345 678',
      defaultLocationLabel: 'Default Province / Location',
      noDefaultLocation: 'No default province',
      preferencesSectionTitle: 'Language & Money Exchange',
      preferencesSectionSubtitle: 'Sync your preferred language, default sales currency, and USD to KHR rate.',
      languageLabel: 'Interface Language',
      currencyLabel: 'Default Sales Currency',
      exchangeRateLabel: 'Exchange Rate ($1 = ៛)',
      saveButton: 'Save Account Settings',
      savingButton: 'Saving...',
      savedMessage: 'Account settings saved and synced.',
      resetDefaultsButton: 'Reset Defaults',
      genericSaveError: 'Unable to save account settings. Please try again.',
      summaryCardTitle: 'Account Overview',
      summaryContactsLabel: 'Saved Contacts',
      summarySalesLabel: 'Recorded Sales',
      themeLabel: 'Appearance',
      themeLight: 'Light',
      themeDark: 'Dark',
    },
  },
  km: {
    nav: {
      directory: 'បញ្ជីទំនាក់ទំនង',
      addContact: 'បន្ថែមទំនាក់ទំនង',
      dashboard: 'ផ្ទាំងលក់ផលិតផល',
      settings: 'ការកំណត់',
      categories: 'ប្រភេទ',
      exportExcel: 'នាំចេញ Excel',
      newContact: 'ទំនាក់ទំនងថ្មី',
      signIn: 'ចូលគណនី',
      signingIn: 'កំពុងចូល...',
      alertsAria: (count) =>
        count > 0
          ? `មានទំនាក់ទំនង ${count} ដល់កំណត់ជូនដំណឹង ១៤ ថ្ងៃ`
          : 'គ្មានការជូនដំណឹង ១៤ ថ្ងៃទេ',
      toggleDarkMode: 'ប្តូរទៅផ្ទៃងងឹត',
      toggleLightMode: 'ប្តូរទៅផ្ទៃភ្លឺ',
    },
    auth: {
      initializing: 'កំពុងដំណើរការប្រព័ន្ធ...',
      eyebrow: 'សៀវភៅកត់ត្រាទំនាក់ទំនង និងទីតាំងផ្ទាល់ខ្លួន',
      heroTitle: 'រៀបចំឈ្មោះទំនាក់ទំនង លេខទូរស័ព្ទ ទីតាំង និងប្រភេទនៅកន្លែងតែមួយ។',
      heroDescription:
        'ចូលប្រើដោយគណនី Google ដើម្បីបង្កើតបញ្ជីទំនាក់ទំនង និងតាមដានការលក់ផលិតផលរបស់អ្នក។ បញ្ចូលលេខទូរស័ព្ទ ជ្រើសរើសទីតាំង មុខទំនិញ ព្រមទាំងនាំចេញជា Excel។',
      continueGoogle: 'បន្តជាមួយ Google',
      connectingGoogle: 'កំពុងភ្ជាប់ទៅ Google...',
      schemaTitle: 'ព័ត៌មានស្នូលនៃកំណត់ត្រា',
      schemaSubtitle: 'កំណត់ត្រានីមួយៗរក្សាទុកព័ត៌មានសំខាន់ៗសម្រាប់ការស្វែងរករហ័ស។',
      fieldNameTitle: 'ឈ្មោះទំនាក់ទំនង',
      fieldNameDesc: 'ឈ្មោះពេញ សមាជិកក្រុម ឬឈ្មោះអាជីវកម្មរហូតដល់ ១០០ តួអក្សរ។',
      fieldPhoneTitle: 'លេខទូរស័ព្ទ',
      fieldPhoneDesc: 'បង្ហាញច្បាស់លាស់ ងាយស្រួលចម្លង ហៅចេញ និងបើក Telegram ផ្ទាល់។',
      fieldLocationTitle: 'ជ្រើសរើសទីតាំង',
      fieldLocationDesc: 'ជ្រើសរើសរាជធានី/ខេត្តពីបញ្ជី ឬបើកមើលលើផែនទី។',
      fieldCategoryTitle: 'ប្រភេទ មុខទំនិញ និងផ្ទាំងលក់',
      fieldCategoryDesc:
        'កត់ត្រាប្រភេទ មុខទំនិញ និងតាមដានចំណូល និងបរិមាណលក់ផលិតផលសរុប។',
      signedInFallback: 'គណនីដែលបានចូល',
      signOut: 'ចាកចេញ',
    },
    form: {
      newHeading: 'បញ្ចូលទំនាក់ទំនងថ្មី',
      editHeading: 'កែប្រែទំនាក់ទំនង',
      newSubtitle: 'បញ្ចូលឈ្មោះ លេខទូរស័ព្ទ ទីតាំង ប្រភេទ និងមុខទំនិញ។',
      editSubtitlePrefix: 'កំពុងកែប្រែ',
      cancel: 'បោះបង់',
      nameLabel: 'ឈ្មោះទំនាក់ទំនង',
      namePlaceholder: 'ឧ. សុខ ដារ៉ា ឬ ក្រុមហ៊ុន ភ្នំពេញ',
      phoneLabel: 'លេខទូរស័ព្ទ',
      phonePlaceholder: 'ឧ. +855 12 345 678',
      hasTelegramLabel: 'លេខទូរស័ព្ទនេះមាន Telegram',
      locationLabel: 'ទីតាំង',
      locationSelectPlaceholder: 'ជ្រើសរើសទីតាំង...',
      customLocationOption: 'ទីតាំងផ្ទាល់ខ្លួន (វាយខាងក្រោម)',
      locationPlaceholder: 'ឧ. ផ្លូវព្រះមុនីវង្ស រាជធានីភ្នំពេញ',
      categoryLabel: 'ប្រភេទ',
      categoryPlaceholder: 'ជ្រើសរើសខាងក្រោម ឬវាយប្រភេទថ្មី',
      quickCategoryAria: 'ជ្រើសរើសប្រភេទរហ័ស',
      itemLabel: 'មុខទំនិញ',
      itemPlaceholder: 'ជ្រើសរើសខាងក្រោម ឬវាយមុខទំនិញថ្មី',
      quickItemAria: 'ជ្រើសរើសមុខទំនិញរហ័ស',
      notesLabel: 'កំណត់ចំណាំ',
      optionalTag: '(ជាជម្រើស)',
      notesPlaceholder: 'លេខកូដទ្វារ ម៉ោងធ្វើការ ឬតួនាទី',
      statusLabel: 'ស្ថានភាពអតិថិជន',
      statusNew: 'ទំនាក់ទំនងថ្មី',
      statusFollowUp: 'តាមដានបន្ត',
      statusOldCustomer: 'អតិថិជនចាស់',
      getReadyLabel: 'ត្រៀមរួចរាល់សម្រាប់តាមដាន (Get Ready)',
      lastContactedLabel: 'ថ្ងៃទំនាក់ទំនងចុងក្រោយ',
      lastContactedHint: 'ប្តូរជាចំណុចពណ៌លឿងរៀងរាល់ ៥ ថ្ងៃ ហើយត្រឡប់ជាបៃតងវិញពេលចុច Get Ready ហៅ ឬ Telegram និងជូនដំណឹងនៅ ១៤ ថ្ងៃ។',
      saveButton: 'រក្សាទុកទំនាក់ទំនង',
      savingButton: 'កំពុងរក្សាទុក...',
      updateButton: 'កែប្រែទំនាក់ទំនង',
      updatingButton: 'កំពុងកែប្រែ...',
      savedMessage: 'បានរក្សាទុកទំនាក់ទំនងទៅក្នុងបញ្ជី។',
      updatedMessage: 'បានកែប្រែទំនាក់ទំនងរួចរាល់។',
      genericSaveError: 'មិនអាចរក្សាទុកទំនាក់ទំនងបានទេ។ សូមព្យាយាមម្តងទៀត។',
      presetCategories: ['អតិថិជន'],
      presetItems: [
        'គ្រឿងចក្រ & គ្រឿងបន្លាស់',
        'ជីគីមី & ថ្នាំកសិកម្ម',
        'ជីកំប៉ុស',
        'វត្ថុធាតុដើម & កសិផល',
        'ចំណី & ថ្នាំសត្វ CP',
        'អាហារផ្សិត & សម្ភារៈ',
        'ស្ករ',
      ],
      presetLocations: [
        'ភ្នំពេញ',
        'បន្ទាយមានជ័យ',
        'បាត់ដំបង',
        'កំពង់ចាម',
        'កំពង់ឆ្នាំង',
        'កំពង់ស្ពឺ',
        'កំពង់ធំ',
        'កំពត',
        'កណ្តាល',
        'កែប',
        'កោះកុង',
        'ក្រចេះ',
        'មណ្ឌលគិរី',
        'ឧត្តរមានជ័យ',
        'ប៉ៃលិន',
        'ព្រះសីហនុ',
        'ព្រះវិហារ',
        'ព្រៃវែង',
        'ពោធិ៍សាត់',
        'រតនគិរី',
        'សៀមរាប',
        'ស្ទឹងត្រែង',
        'ស្វាយរៀង',
        'តាកែវ',
        'ត្បូងឃ្មុំ',
      ],
    },
    validation: {
      nameRequired: 'សូមបញ្ចូលឈ្មោះទំនាក់ទំនង។',
      nameMax: (max) => `ឈ្មោះទំនាក់ទំនងមិនត្រូវលើសពី ${max} តួអក្សរទេ។`,
      phoneMin: 'សូមបញ្ចូលលេខទូរស័ព្ទត្រឹមត្រូវ (យ៉ាងតិច ៣ តួអក្សរ)។',
      phonePattern: 'ប្រើបានតែលេខ ដកឃ្លា + - . ឬវង់ក្រចកប៉ុណ្ណោះ។',
      locationRequired: 'សូមជ្រើសរើស ឬបញ្ចូលទីតាំង។',
      locationMax: (max) => `ទីតាំងមិនត្រូវលើសពី ${max} តួអក្សរទេ។`,
      categoryRequired: 'សូមជ្រើសរើស ឬវាយបញ្ចូលប្រភេទ។',
      categoryMax: (max) => `ប្រភេទមិនត្រូវលើសពី ${max} តួអក្សរទេ។`,
      itemMax: (max) => `មុខទំនិញមិនត្រូវលើសពី ${max} តួអក្សរទេ។`,
      notesMax: (max) => `កំណត់ចំណាំមិនត្រូវលើសពី ${max} តួអក្សរទេ។`,
      dateInvalid: 'សូមជ្រើសរើសកាលបរិច្ឆេទត្រឹមត្រូវ។',
    },
    saleValidation: {
      productRequired: 'សូមបញ្ចូលឈ្មោះផលិតផល។',
      productMax: (max) => `ឈ្មោះផលិតផលមិនត្រូវលើសពី ${max} តួអក្សរទេ។`,
      quantityMin: 'បរិមាណត្រូវតែយ៉ាងតិច ១។',
      quantityMax: 'បរិមាណមិនត្រូវលើសពី 1,000,000 ទេ។',
      priceMin: 'តម្លៃឯកតាមិនអាចតិចជាង ០ ទេ។',
      priceMax: 'តម្លៃឯកតាលើសកំណត់អនុញ្ញាត។',
      customerMax: (max) => `ឈ្មោះអតិថិជនមិនត្រូវលើសពី ${max} តួអក្សរទេ។`,
      locationRequired: 'សូមជ្រើសរើសទីតាំង។',
      locationMax: (max) => `ទីតាំងមិនត្រូវលើសពី ${max} តួអក្សរទេ។`,
      categoryRequired: 'សូមជ្រើសរើស ឬវាយបញ្ចូលប្រភេទ។',
      categoryMax: (max) => `ប្រភេទមិនត្រូវលើសពី ${max} តួអក្សរទេ។`,
      dateInvalid: 'សូមជ្រើសរើសកាលបរិច្ឆេទត្រឹមត្រូវ។',
      notesMax: (max) => `កំណត់ចំណាំមិនត្រូវលើសពី ${max} តួអក្សរទេ។`,
    },
    directory: {
      savedContacts: 'ទំនាក់ទំនងសរុប',
      categories: 'ប្រភេទ',
      locations: 'ទីតាំង',
      exportExcel: 'នាំចេញ Excel',
      heading: 'បញ្ជីទំនាក់ទំនង',
      locationFilterLabel: 'ទីតាំង',
      allLocations: 'ទីតាំងទាំងអស់',
      itemFilterLabel: 'មុខទំនិញ',
      allItems: 'មុខទំនិញទាំងអស់',
      sortBy: 'តម្រៀបតាម',
      sortRecent: 'បន្ថែមថ្មីៗ',
      sortName: 'ឈ្មោះ (ក–អ)',
      sortLocation: 'ទីតាំង (ក–អ)',
      sortCategory: 'ប្រភេទ (ក–អ)',
      sortItem: 'មុខទំនិញ (ក–អ)',
      searchPlaceholder: 'ស្វែងរកតាមឈ្មោះ លេខទូរស័ព្ទ ទីតាំង ប្រភេទ ឬមុខទំនិញ...',
      searchAria: 'ស្វែងរកទំនាក់ទំនង',
      clearSearchAria: 'សម្អាតការស្វែងរក',
      filterGroupAria: 'ត្រងទំនាក់ទំនងតាមប្រភេទ',
      itemFilterGroupAria: 'ត្រងទំនាក់ទំនងតាមប្រភេទមុខទំនិញ',
      all: 'ទាំងអស់',
      loadingAria: 'កំពុងផ្ទុកទំនាក់ទំនង',
      emptyTitle: 'មិនទាន់មានទំនាក់ទំនងនៅឡើយទេ',
      emptyDesc:
        'បញ្ចូលឈ្មោះ លេខទូរស័ព្ទ ទីតាំង ប្រភេទ និងមុខទំនិញនៅក្នុងទម្រង់ ដើម្បីចាប់ផ្តើមបង្កើតបញ្ជីរបស់អ្នក។',
      addFirstButton: 'បន្ថែមទំនាក់ទំនងដំបូង',
      filteredEmptyTitle: 'រកមិនឃើញទំនាក់ទំនងត្រូវគ្នាទេ',
      filteredEmptyDesc:
        'គ្មានកំណត់ត្រាណាត្រូវនឹងការស្វែងរក ទីតាំង មុខទំនិញ ឬប្រភេទដែលបានជ្រើសទេ។',
      clearFilters: 'សម្អាតតម្រង',
      colName: 'ឈ្មោះទំនាក់ទំនង',
      colPhone: 'លេខទូរស័ព្ទ',
      colLocation: 'ទីតាំង',
      colCategory: 'ប្រភេទ',
      colItem: 'មុខទំនិញ',
      colStatus: 'ស្ថានភាព',
      colGetReady: 'ត្រៀមតាមដាន',
      colActions: 'សកម្មភាព',
      statusFilterLabel: 'ស្ថានភាព & ការជូនដំណឹង',
      statusFilterGroupAria: 'ត្រងទំនាក់ទំនងតាមស្ថានភាព ការជូនដំណឹង ១៤ ថ្ងៃ ឬត្រៀមរួចរាល់',
      filterStatusAll: 'ស្ថានភាពទាំងអស់',
      filterNew: 'ទំនាក់ទំនងថ្មី',
      filterFollowUp: 'តាមដានបន្ត',
      filterOldCustomer: 'អតិថិជនចាស់',
      filter14DaysAlert: 'ជូនដំណឹង ១៤ ថ្ងៃ',
      filterGetReady: 'ត្រៀមតាមដាន',
      alert14DaysTitle: 'ការជូនដំណឹងទំនាក់ទំនងដល់ ១៤ ថ្ងៃ',
      alert14DaysDesc: (count) =>
        `មានទំនាក់ទំនងចំនួន ${count} ដែលដល់ ១៤ ថ្ងៃឬច្រើនជាងនេះហើយ ត្រូវការទាក់ទងតាមដានបន្ត។`,
      view14DaysAlert: 'មើលទំនាក់ទំនងដល់ ១៤ ថ្ងៃ',
      due5DaysBadge: (days) => `តាមដាន ${days} ថ្ងៃ`,
      dueAlertBadge: (days) => `ជូនដំណឹង ${days} ថ្ងៃ`,
      lastContactPrefix: 'ចុងក្រោយ៖',
      daysAgo: (days) => `${days} ថ្ងៃមុន`,
      todayWord: 'ថ្ងៃនេះ',
      markContactedButton: 'បានទាក់ទងថ្ងៃនេះ',
      getReadyCheckedLabel: 'រួចរាល់',
      getReadyUncheckedLabel: 'ត្រៀម',
      toggleGetReadyAria: (name) => `គូសធីកត្រៀមតាមដានសម្រាប់ ${name}`,
      changeStatusAria: (name, statusLabel) => `ប្តូរស្ថានភាព ${name} ទៅជា ${statusLabel}`,
      callTitle: 'ហៅទូរស័ព្ទ',
      callButton: 'ហៅ',
      telegramButton: 'Telegram',
      openTelegramTitle: 'បើក Telegram',
      openTelegramAria: (name) => `បើក Telegram សម្រាប់ ${name}`,
      copyPhoneAria: (name) => `ចម្លងលេខទូរស័ព្ទរបស់ ${name}`,
      copyPhoneTitle: 'ចម្លងលេខទូរស័ព្ទ',
      openMapsTitle: (location) => `បើក ${location} ក្នុងផែនទី`,
      confirmDelete: 'បញ្ជាក់',
      deleting: 'កំពុងលុប...',
      cancelDelete: 'បោះបង់',
      editAria: (name) => `កែប្រែ ${name}`,
      editTitle: 'កែប្រែទំនាក់ទំនង',
      deleteAria: (name) => `លុប ${name}`,
      deleteTitle: 'លុបទំនាក់ទំនង',
      excelSheetName: 'ទំនាក់ទំនង',
      excelHeaders: [
        'ឈ្មោះ',
        'លេខទូរស័ព្ទ',
        'ទីតាំង',
        'ប្រភេទ',
        'មុខទំនិញ',
        'ស្ថានភាព',
        'ត្រៀមរួចរាល់',
        'ថ្ងៃទំនាក់ទំនងចុងក្រោយ',
        'កំណត់ចំណាំ',
      ],
    },
    sales: {
      kpiRevenue: 'ចំណូលលក់ផលិតផលសរុប',
      kpiUnits: 'ចំនួនផលិតផលលក់សរុប',
      kpiOrders: 'ចំនួនការបញ្ជាទិញ',
      kpiAverage: 'តម្លៃមធ្យមក្នុង ១ ដង',
      formTitleNew: 'កត់ត្រាការលក់ផលិតផល',
      formTitleEdit: 'កែប្រែកំណត់ត្រាលក់',
      formSubtitle: 'បញ្ចូលផលិតផលដែលបានលក់ បរិមាណ តម្លៃ ទីតាំង និងប្រភេទ។',
      prefillLabel: 'បំពេញរហ័សពីទំនាក់ទំនង',
      prefillPlaceholder: 'ជ្រើសរើសទំនាក់ទំនង (ជាជម្រើស)...',
      productLabel: 'ផលិតផល / មុខទំនិញ',
      productPlaceholder: 'ឧ. គ្រាប់កាហ្វេ ១គីឡូ',
      quantityLabel: 'បរិមាណ',
      unitPriceLabel: 'តម្លៃឯកតា ($)',
      unitPriceLabelKhr: 'តម្លៃឯកតា (៛)',
      currencyUsd: '$ ដុល្លារ',
      currencyKhr: '៛ រៀល',
      displayCurrencyLabel: 'រូបិយប័ណ្ណបង្ហាញ',
      exchangeRateLabel: 'អត្រាប្តូរប្រាក់ ($1 =)',
      computedTotalLabel: 'ទឹកប្រាក់លក់សរុប',
      customerLabel: 'ឈ្មោះអតិថិជន',
      customerPlaceholder: 'ឈ្មោះអ្នកទិញ (ជាជម្រើស)',
      locationLabel: 'ទីតាំង',
      categoryLabel: 'ប្រភេទ',
      dateLabel: 'កាលបរិច្ឆេទលក់',
      notesLabel: 'កំណត់ចំណាំ',
      notesPlaceholder: 'លេខវិក្កយបត្រ ការទូទាត់ ឬសម្គាល់',
      submitNew: 'រក្សាទុកការលក់',
      submittingNew: 'កំពុងរក្សាទុក...',
      submitEdit: 'កែប្រែការលក់',
      submittingEdit: 'កំពុងកែប្រែ...',
      savedMessage: 'បានកត់ត្រាការលក់ផលិតផលរួចរាល់។',
      updatedMessage: 'បានកែប្រែកំណត់ត្រាលក់រួចរាល់។',
      genericSaveError: 'មិនអាចរក្សាទុកការលក់បានទេ។ សូមព្យាយាមម្តងទៀត។',
      filterAllTime: 'គ្រប់ពេល',
      filterThisMonth: 'ខែនេះ',
      filterToday: 'ថ្ងៃនេះ',
      allLocations: 'ទីតាំងទាំងអស់',
      allCategories: 'ប្រភេទទាំងអស់',
      exportExcel: 'ទាញយក Excel',
      exportPdf: 'ទាញយក PDF',
      exportingPdf: 'កំពុងបង្កើត PDF...',
      productBreakdownTitle: 'ការលក់សរុបតាមផលិតផល',
      productBreakdownSubtitle: 'រៀបតាមចំណូលលក់សរុបនៃផលិតផលនីមួយៗ។',
      colProduct: 'ផលិតផល',
      colOrders: 'ចំនួនដង',
      colUnits: 'បរិមាណលក់',
      colShare: 'សមាមាត្រចំណូល',
      colRevenue: 'ចំណូលសរុប',
      byLocationTitle: 'ការលក់តាមទីតាំង',
      byCategoryTitle: 'ការលក់តាមប្រភេទ',
      transactionsTitle: 'ប្រវត្តិការលក់ផលិតផល',
      colDate: 'កាលបរិច្ឆេទ',
      colCustomer: 'អតិថិជន',
      colQty: 'ចំនួន',
      colUnitPrice: 'តម្លៃឯកតា',
      colTotal: 'សរុប',
      colActions: 'សកម្មភាព',
      emptyTitle: 'មិនទាន់មានកំណត់ត្រាលក់ផលិតផលទេ',
      emptyDesc:
        'ប្រើទម្រង់នៅខាងឆ្វេងដើម្បីកត់ត្រាការលក់ផលិតផលដំបូង និងតាមដានចំណូល និងបរិមាណលក់សរុប។',
      filteredEmptyTitle: 'គ្មានកំណត់ត្រាលក់ត្រូវគ្នាទេ',
      filteredEmptyDesc: 'សាកល្បងផ្លាស់ប្តូរកាលបរិច្ឆេទ ទីតាំង ឬប្រភេទ។',
      clearFilters: 'សម្អាតតម្រង',
      excelSheetName: 'ការលក់ផលិតផល',
      excelHeaders: [
        'កាលបរិច្ឆេទ',
        'ផលិតផល',
        'បរិមាណ',
        'តម្លៃឯកតា ($)',
        'សរុប ($)',
        'តម្លៃឯកតា (៛)',
        'សរុប (៛)',
        'អតិថិជន',
        'ទីតាំង',
        'ប្រភេទ',
        'កំណត់ចំណាំ',
      ],
      donutTitle: 'ក្រាហ្វិកភាគរយរង្វង់ (Circle % Donut Chart)',
      donutSubtitle: 'បែងចែកភាគរយ (%) តាមប្រភេទ ទីតាំង អតិថិជន និងមុខទំនិញ',
      donutBadge: '100% PERCENTAGE',
      donutTotalLabel: 'សរុបទាំងអស់ (TOTAL)',
      donutHoverHint: 'យក Mouse ចង្អុលលើរង្វង់ដើម្បីមើលភាគរយ (%) លម្អិត',
      tabCategory: 'ប្រភេទ (Category)',
      tabLocation: 'ទីតាំង (Location)',
      tabCustomer: 'អតិថិជន (Customer)',
      tabProducts: 'មុខទំនិញ (Products)',
      distinctCount: (count, label) => `${count} ${label}ផ្សេងគ្នា`,
      dimLabels: {
        category: 'ប្រភេទ',
        location: 'ទីតាំង',
        customer: 'អតិថិជន',
        products: 'មុខទំនិញ',
      },
      itemPrefix: {
        category: 'ប្រភេទ',
        location: 'ទីតាំង',
        customer: 'អតិថិជន',
        products: 'មុខទំនិញ',
      },
      qtyLabel: 'បរិមាណ',
      unitsWord: 'ឯកតា',
      ordersWord: 'ដង',
      walkInCustomer: 'អតិថិជនទូទៅ',
    },
    language: {
      label: 'ភាសា',
      english: 'English',
      khmer: 'ខ្មែរ',
    },
    pages: {
      addTab: 'បន្ថែមទំនាក់ទំនង',
      directoryTab: 'បញ្ជីទំនាក់ទំនង',
      dashboardTab: 'ផ្ទាំងលក់ផលិតផល',
      settingsTab: 'ការកំណត់',
      overviewTitle: 'សង្ខេបបញ្ជីទំនាក់ទំនង',
      overviewSubtitle: 'មើល ស្វែងរក ត្រង និងគ្រប់គ្រងទំនាក់ទំនងទាំងអស់នៅលើទំព័របញ្ជីទំនាក់ទំនង។',
      openDirectoryButton: 'បើកទំព័របញ្ជីទំនាក់ទំនង',
      recentTitle: 'រក្សាទុកថ្មីៗ',
      backToDirectory: 'ត្រឡប់ទៅបញ្ជីទំនាក់ទំនង',
    },
    settingsValidation: {
      displayNameRequired: 'សូមបញ្ចូលឈ្មោះបង្ហាញ ឬឈ្មោះអាជីវកម្ម។',
      displayNameMax: (max) => `ឈ្មោះបង្ហាញមិនត្រូវលើសពី ${max} តួអក្សរទេ។`,
      phoneInvalid: 'សូមបញ្ចូលលេខទូរស័ព្ទត្រឹមត្រូវ (យ៉ាងតិច ៣ ខ្ទង់) ឬទុកទទេ។',
      locationMax: (max) => `ទីតាំងលំនាំដើមមិនត្រូវលើសពី ${max} តួអក្សរទេ។`,
      exchangeRateInvalid: 'អត្រាប្តូរប្រាក់ត្រូវតែនៅចន្លោះ 100 ដល់ 100,000 ៛។',
    },
    settings: {
      title: 'ការកំណត់គណនីអ្នកប្រើប្រាស់',
      subtitle: 'គ្រប់គ្រងគណនី Google ឈ្មោះអាជីវកម្ម ខេត្តលំនាំដើម ភាសា និងរូបិយប័ណ្ណរបស់អ្នក។',
      accountSectionTitle: 'គណនី Google និងការចូលប្រើ',
      accountSectionSubtitle: 'ទំនាក់ទំនង ការលក់ និងការកំណត់របស់អ្នកត្រូវបានរក្សាទុកដោយសុវត្ថិភាពក្នុងគណនីនេះ។',
      verifiedBadge: 'គណនី Google បានផ្ទៀងផ្ទាត់',
      switchAccountButton: 'ប្តូរគណនី Google',
      switchingAccount: 'កំពុងប្តូរគណនី...',
      signOutButton: 'ចាកចេញ',
      profileSectionTitle: 'ព័ត៌មានផ្ទាល់ខ្លួន និងតម្លៃលំនាំដើម',
      profileSectionSubtitle: 'បង្ហាញលើរបាយការណ៍លក់ និងបំពេញជាមុនក្នុងទម្រង់ទំនាក់ទំនង និងការលក់ថ្មី។',
      displayNameLabel: 'ឈ្មោះបង្ហាញ / ឈ្មោះអាជីវកម្ម',
      displayNamePlaceholder: 'ឧ. ដារ៉ា កសិកម្ម',
      businessPhoneLabel: 'លេខទូរស័ព្ទអាជីវកម្ម',
      businessPhonePlaceholder: 'ឧ. +855 12 345 678',
      defaultLocationLabel: 'រាជធានី/ខេត្តលំនាំដើម',
      noDefaultLocation: 'គ្មានខេត្តលំនាំដើម',
      preferencesSectionTitle: 'ភាសា និងការប្តូរប្រាក់',
      preferencesSectionSubtitle: 'កំណត់ភាសា រូបិយប័ណ្ណលក់លំនាំដើម និងអត្រាប្តូរប្រាក់ $ ទៅ ៛។',
      languageLabel: 'ភាសាកម្មវិធី',
      currencyLabel: 'រូបិយប័ណ្ណលក់លំនាំដើម',
      exchangeRateLabel: 'អត្រាប្តូរប្រាក់ ($1 = ៛)',
      saveButton: 'រក្សាទុកការកំណត់',
      savingButton: 'កំពុងរក្សាទុក...',
      savedMessage: 'បានរក្សាទុក និងធ្វើសមកាលកម្មការកំណត់គណនីរួចរាល់។',
      resetDefaultsButton: 'កំណត់ឡើងវិញ',
      genericSaveError: 'មិនអាចរក្សាទុកការកំណត់គណនីបានទេ។ សូមព្យាយាមម្តងទៀត។',
      summaryCardTitle: 'សង្ខេបគណនី',
      summaryContactsLabel: 'ទំនាក់ទំនងសរុប',
      summarySalesLabel: 'កំណត់ត្រាលក់សរុប',
      themeLabel: 'រូបរាងផ្ទៃ',
      themeLight: 'ភ្លឺ (Light)',
      themeDark: 'ងងឹត (Dark)',
    },
  },
};
