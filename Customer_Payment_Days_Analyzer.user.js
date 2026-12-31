// ==UserScript==
// @name         Agees Customer Payment Days Analyzer
// @namespace    https://www.ageesdatacenter.com/gtn/
// @version      1.2.0
// @description  Fetch invoice payments & PDC cheques, analyze customer payment days with full-screen modal, centered search, 3 status tables, and reliable A4 PDF print
// @match        https://www.ageesdatacenter.com/gtn/reports/invoice/invoicelistall_payments.php*
// @match        https://www.ageesdatacenter.com/gtn/dashboardhome.php*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const PAYMENTS_URL = 'https://www.ageesdatacenter.com/gtn/reports/invoice/invoicelistall_payments.php?f=2022-01-01&&t=2050-01-01';
    const PDC_URL = 'https://www.ageesdatacenter.com/gtn/reports/financial/custpostdatecheque.php?f=2026-12-30&&t=2050-01-01';

    // =========================================================================
    //  SYSTEM INV #  -->  OLD/REAL INV # MAPPING
    //  උදාහරණ: '123': '5487'
    // =========================================================================
    const INVOICE_NO_MAP = {
        '679': '6575',
        '678': '8136',
        '677': '4849',
        '676': '5412',
        '675': '8797',
        '674': '8796',
        '673': '7216',
        '672': '7490',
        '671': '7516',
        '670': '8638',
        '669': '8633',
        '668': '8650',
        '667': '8645',
        '666': '8532',
        '665': '8700',
        '664': '7215',
        '663': '8932',
        '662': '8926',
        '661': '8924',
        '660': '8923',
        '659': '8922',
        '658': '8921',
        '657': '8919',
        '656': '8918',
        '655': '8917',
        '654': '8916',
        '653': '8915',
        '652': '8914',
        '651': '8913',
        '650': '8912',
        '649': '8911',
        '648': '8910',
        '647': '8909',
        '646': '8908',
        '645': '8907',
        '644': '8906',
        '643': '8905',
        '642': '8903',
        '641': '8901',
        '640': '8900',
        '639': '8899',
        '638': '8897',
        '637': '8896',
        '636': '8894',
        '635': '8893',
        '634': '8892',
        '633': '8891',
        '632': '8889',
        '631': '8888',
        '630': '8886',
        '629': '8885',
        '628': '8884',
        '627': '8883',
        '626': '8882',
        '625': '8880',
        '624': '8876',
        '623': '8874',
        '622': '8871',
        '621': '8869',
        '620': '8868',
        '619': '8866',
        '618': '8864',
        '617': '8863',
        '616': '8862',
        '615': '8861',
        '614': '8860',
        '613': '8858',
        '612': '8857',
        '611': '8856',
        '610': '8855',
        '609': '8854',
        '608': '8851',
        '607': '8850',
        '606': '8849',
        '605': '8848',
        '604': '8847',
        '603': '8846',
        '602': '8845',
        '601': '8844',
        '600': '8843',
        '599': '8842',
        '598': '8841',
        '597': '8835',
        '596': '8834',
        '595': '8833',
        '594': '8832',
        '593': '8831',
        '592': '8830',
        '591': '8829',
        '590': '8828',
        '589': '8826',
        '588': '8825',
        '587': '8824',
        '586': '8823',
        '585': '8822',
        '584': '8821',
        '583': '8820',
        '582': '8819',
        '581': '8818',
        '580': '8817',
        '579': '8816',
        '578': '8815',
        '577': '8814',
        '576': '8813',
        '575': '8812',
        '574': '8811',
        '573': '8809',
        '572': '8808',
        '571': '8805',
        '570': '8804',
        '569': '8803',
        '568': '8800',
        '567': '8799',
        '566': '8798',
        '565': '8795',
        '564': '8794',
        '563': '8793',
        '562': '8792',
        '561': '8790',
        '560': '8789',
        '559': '8787',
        '558': '8786',
        '557': '8785',
        '556': '8784',
        '555': '8783',
        '554': '8782',
        '553': '8781',
        '552': '8780',
        '551': '8779',
        '550': '8777',
        '549': '8775',
        '548': '8771',
        '547': '8770',
        '546': '8769',
        '545': '8768',
        '544': '8766',
        '543': '8765',
        '542': '8764',
        '541': '8762',
        '540': '8759',
        '539': '8758',
        '538': '8757',
        '537': '8756',
        '536': '8755',
        '535': '8754',
        '534': '8752',
        '533': '8750',
        '532': '8749',
        '531': '8747',
        '530': '8746',
        '529': '8745',
        '528': '8744',
        '527': '8743',
        '526': '8738',
        '525': '8737',
        '524': '8735',
        '523': '8734',
        '522': '8733',
        '521': '8732',
        '520': '8731',
        '519': '8729',
        '518': '8727',
        '517': '8726',
        '516': '8724',
        '515': '8723',
        '514': '8722',
        '513': '8721',
        '512': '8720',
        '511': '8719',
        '510': '8718',
        '509': '8717',
        '508': '8716',
        '507': '8715',
        '506': '8714',
        '505': '8713',
        '504': '8711',
        '503': '8710',
        '502': '8709',
        '501': '8708',
        '500': '8707',
        '499': '8706',
        '498': '8704',
        '497': '8703',
        '496': '8702',
        '495': '8701',
        '494': '8697',
        '493': '8695',
        '492': '8694',
        '491': '8693',
        '490': '8692',
        '489': '8691',
        '488': '8688',
        '487': '8687',
        '486': '8686',
        '485': '8683',
        '484': '8681',
        '483': '8680',
        '482': '8679',
        '481': '8678',
        '480': '8677',
        '479': '8676',
        '478': '8675',
        '477': '8674',
        '476': '8673',
        '475': '8672',
        '474': '8671',
        '473': '8670',
        '472': '8668',
        '471': '8666',
        '470': '8664',
        '469': '8663',
        '468': '8662',
        '467': '8661',
        '466': '8659',
        '465': '8658',
        '464': '8657',
        '463': '8653',
        '462': '8652',
        '461': '8651',
        '460': '8649',
        '459': '8648',
        '458': '8647',
        '457': '8646',
        '456': '8644',
        '455': '8643',
        '454': '8642',
        '453': '8641',
        '452': '8640',
        '451': '8637',
        '450': '8636',
        '449': '8631',
        '448': '8630',
        '447': '8629',
        '446': '8628',
        '445': '8626',
        '444': '8621',
        '443': '8617',
        '442': '8616',
        '441': '8614',
        '440': '8611',
        '439': '8610',
        '438': '8609',
        '437': '8608',
        '436': '8604',
        '435': '8603',
        '434': '8602',
        '433': '8601',
        '432': '8600',
        '431': '8599',
        '430': '8598',
        '429': '8597',
        '428': '8596',
        '427': '8595',
        '426': '8592',
        '425': '8589',
        '424': '8588',
        '423': '8587',
        '422': '8586',
        '421': '8585',
        '420': '8584',
        '419': '8583',
        '418': '8580',
        '417': '8579',
        '416': '8578',
        '415': '8577',
        '414': '8576',
        '413': '8574',
        '412': '8573',
        '411': '8572',
        '410': '8571',
        '409': '8570',
        '408': '8567',
        '407': '8566',
        '406': '8565',
        '405': '8564',
        '404': '8563',
        '403': '8561',
        '402': '8560',
        '401': '8559',
        '400': '8558',
        '399': '8557',
        '398': '8556',
        '397': '8555',
        '396': '8554',
        '395': '8552',
        '394': '8549',
        '393': '8548',
        '392': '8547',
        '391': '8546',
        '390': '8545',
        '389': '8544',
        '388': '8543',
        '387': '8540',
        '386': '8537',
        '385': '8536',
        '384': '8533',
        '383': '8520',
        '382': '8516',
        '381': '8508',
        '380': '8507',
        '379': '8502',
        '378': '8501',
        '377': '8498',
        '376': '8497',
        '375': '8495',
        '374': '8487',
        '373': '8484',
        '372': '8479',
        '371': '8474',
        '370': '8473',
        '369': '8472',
        '368': '8471',
        '367': '8466',
        '366': '8465',
        '365': '8463',
        '364': '8460',
        '363': '8459',
        '362': '8455',
        '361': '8452',
        '360': '8445',
        '359': '8443',
        '358': '8441',
        '357': '8439',
        '356': '8428',
        '355': '8427',
        '354': '8426',
        '353': '8423',
        '352': '8411',
        '351': '8404',
        '350': '8403',
        '349': '8401',
        '348': '8399',
        '347': '8395',
        '346': '8387',
        '345': '8386',
        '344': '8385',
        '343': '8381',
        '342': '8376',
        '341': '8373',
        '340': '8371',
        '339': '8370',
        '338': '8367',
        '337': '8362',
        '336': '8358',
        '335': '8351',
        '334': '8347',
        '333': '8346',
        '332': '8328',
        '331': '8312',
        '330': '8311',
        '329': '8310',
        '328': '8300',
        '327': '8291',
        '326': '8288',
        '325': '8284',
        '324': '8281',
        '323': '8280',
        '322': '8275',
        '321': '8260',
        '320': '8258',
        '319': '8251',
        '318': '8246',
        '317': '8241',
        '316': '8240',
        '315': '8239',
        '314': '8237',
        '313': '8221',
        '312': '8216',
        '311': '8215',
        '310': '8214',
        '309': '8208',
        '308': '8206',
        '307': '8196',
        '306': '8186',
        '305': '8183',
        '304': '8178',
        '303': '8170',
        '302': '8169',
        '301': '8163',
        '300': '8160',
        '299': '8149',
        '298': '8146',
        '297': '8131',
        '296': '8127',
        '295': '8126',
        '294': '8119',
        '293': '8108',
        '292': '8102',
        '291': '8085',
        '290': '8075',
        '289': '8069',
        '288': '8060',
        '287': '8059',
        '286': '8055',
        '285': '8052',
        '284': '8051',
        '283': '8041',
        '282': '8037',
        '281': '7995',
        '280': '7983',
        '279': '7977',
        '278': '7971',
        '277': '7951',
        '276': '7945',
        '275': '7941',
        '274': '7936',
        '273': '7933',
        '272': '7922',
        '271': '7914',
        '270': '7901',
        '269': '7893',
        '268': '7886',
        '267': '7884',
        '266': '7872',
        '265': '7870',
        '264': '7869',
        '263': '7861',
        '262': '7853',
        '261': '7839',
        '260': '7818',
        '259': '7810',
        '258': '7809',
        '257': '7807',
        '256': '7771',
        '255': '7769',
        '254': '7767',
        '253': '7766',
        '252': '7748',
        '251': '7746',
        '250': '7736',
        '249': '7718',
        '248': '7699',
        '247': '7682',
        '246': '7681',
        '245': '7680',
        '244': '7669',
        '243': '7651',
        '242': '7650',
        '241': '7644',
        '240': '7617',
        '239': '7606',
        '238': '7602',
        '237': '7600',
        '236': '7574',
        '235': '7570',
        '234': '7558',
        '233': '7557',
        '232': '7555',
        '231': '7553',
        '230': '7526',
        '229': '7525',
        '228': '7492',
        '227': '7469',
        '226': '7447',
        '225': '7445',
        '224': '7443',
        '223': '7441',
        '222': '7426',
        '221': '7402',
        '220': '7377',
        '219': '7367',
        '218': '7359',
        '217': '7328',
        '216': '7327',
        '215': '7326',
        '214': '7284',
        '213': '7275',
        '212': '7273',
        '211': '7244',
        '210': '7236',
        '209': '7214',
        '208': '7174',
        '207': '7162',
        '206': '7112',
        '205': '7111',
        '204': '7100',
        '203': '7088',
        '202': '7080',
        '201': '7074',
        '200': '7071',
        '199': '7062',
        '198': '7053',
        '197': '7048',
        '196': '7030',
        '195': '7007',
        '194': '6989',
        '193': '6987',
        '192': '6986',
        '191': '6939',
        '190': '6938',
        '189': '6937',
        '188': '6904',
        '187': '6895',
        '186': '6849',
        '185': '6843',
        '184': '6836',
        '183': '6831',
        '182': '6829',
        '181': '6820',
        '180': '6803',
        '179': '6791',
        '178': '6774',
        '177': '6727',
        '176': '6725',
        '175': '6694',
        '174': '6684',
        '173': '6677',
        '172': '6655',
        '171': '6640',
        '170': '6599',
        '169': '6579',
        '168': '6527',
        '167': '6508',
        '166': '6507',
        '165': '6486',
        '164': '6474',
        '163': '6473',
        '162': '6460',
        '161': '6447',
        '160': '6441',
        '159': '6395',
        '158': '6391',
        '157': '6384',
        '156': '6378',
        '155': '6360',
        '154': '6344',
        '153': '6306',
        '152': '6302',
        '151': '6290',
        '150': '6288',
        '149': '6286',
        '148': '6270',
        '147': '6251',
        '146': '6204',
        '145': '6195',
        '144': '6194',
        '143': '6140',
        '142': '6120',
        '141': '6064',
        '140': '6055',
        '139': '6054',
        '138': '6051',
        '137': '6049',
        '136': '6048',
        '135': '6036',
        '134': '6011',
        '133': '5973',
        '132': '5928',
        '131': '5891',
        '130': '5889',
        '129': '5839',
        '128': '5822',
        '127': '5786',
        '126': '5771',
        '125': '5751',
        '124': '5745',
        '123': '5726',
        '122': '5719',
        '121': '5682',
        '120': '5669',
        '119': '5657',
        '118': '5651',
        '117': '5626',
        '116': '5612',
        '115': '5611',
        '114': '5595',
        '113': '5584',
        '112': '5553',
        '111': '5545',
        '110': '5535',
        '109': '5534',
        '108': '5508',
        '107': '5490',
        '106': '5486',
        '105': '5471',
        '104': '5440',
        '103': '5427',
        '102': '5422',
        '101': '5367',
        '100': '5355',
        '99': '5345',
        '98': '5327',
        '97': '5323',
        '96': '5322',
        '95': '5316',
        '94': '5314',
        '93': '5307',
        '92': '5299',
        '91': '5298',
        '90': '5297',
        '89': '5296',
        '88': '5293',
        '87': '5292',
        '86': '5270',
        '85': '5267',
        '84': '5243',
        '83': '5222',
        '82': '5203',
        '81': '5199',
        '80': '5185',
        '79': '5172',
        '78': '5171',
        '77': '5170',
        '76': '5145',
        '75': '5063',
        '74': '5053',
        '73': '5050',
        '72': '551',
        '71': '4977',
        '70': '4970',
        '69': '4963',
        '68': '4954',
        '67': '4945',
        '66': '4943',
        '65': '4939',
        '64': '4930',
        '63': '4928',
        '62': '4916',
        '61': '4889',
        '60': '4863',
        '59': '4840',
        '58': '4781',
        '57': '4762',
        '56': '4756',
        '55': '4706',
        '54': '4680',
        '53': '4658',
        '52': '4640',
        '51': '4635',
        '50': '4616',
        '49': '4610',
        '48': '4575',
        '47': '4520',
        '46': '4469',
        '45': '4465',
        '44': '4425',
        '43': '4416',
        '42': '4401',
        '41': '4341',
        '40': '4180',
        '39': '4084',
        '38': '4053',
        '37': '3788',
        '36': '3646',
        '35': '3425',
        '34': '3336',
        '33': '3275',
        '32': '3010',
        '31': '2969',
        '30': '2945',
        '29': '2918',
        '28': '2739',
        '27': '2715',
        '26': '2587',
        '25': '2419',
        '24': '2390',
        '23': '2387',
        '22': '2384',
        '21': '2376',
        '20': '2317',
        '19': '2227',
        '18': '2179',
        '17': '2161',
        '16': '2148',
        '15': '2089',
        '14': '2014',
        '13': '1948',
        '12': '1824',
        '11': '1790',
        '10': '1767',
        '9': '1697',
        '8': '1597',
        '7': '1535',
        '6': '1471',
        '5': '1085',
        '4': '834',
        '3': '812',
        '2': '780',
        '1': '535',

    };

    const state = {
        rows: [],
        pdcMapByKey: new Map(),
        pdcMapByCheque: new Map(),
        customers: [],
        selectedCustomer: '',
        loaded: false
    };

    // ---------------- Styles & Animations ----------------
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pdaBackdropIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes pdaBackdropOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
        @keyframes pdaModalIn {
            from { opacity: 0; transform: scale(0.985); }
            to { opacity: 1; transform: scale(1); }
        }
        @keyframes pdaModalOut {
            from { opacity: 1; transform: scale(1); }
            to { opacity: 0; transform: scale(0.985); }
        }
        @keyframes pdaPanelIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        #pda-backdrop {
            position: fixed;
            inset: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(15, 23, 42, 0.72);
            backdrop-filter: blur(4px);
            z-index: 99999;
            display: none;
            align-items: stretch;
            justify-content: stretch;
            padding: 0;
        }
        #pda-backdrop.pda-open {
            display: flex;
            animation: pdaBackdropIn 0.24s ease forwards;
        }
        #pda-backdrop.pda-closing {
            display: flex;
            animation: pdaBackdropOut 0.22s ease forwards;
        }

        #pda-modal {
            width: 100vw;
            height: 100vh;
            max-width: 100vw;
            max-height: 100vh;
            background: #f1f5f9;
            border-radius: 0;
            box-shadow: none;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        }
        #pda-backdrop.pda-open #pda-modal {
            animation: pdaModalIn 0.26s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        #pda-backdrop.pda-closing #pda-modal {
            animation: pdaModalOut 0.2s ease forwards;
        }

        .pda-header {
            background: linear-gradient(135deg, #0f172a, #1e3a8a);
            color: #fff;
            padding: 13px 22px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            flex-shrink: 0;
        }
        .pda-header h5 {
            margin: 0;
            font-size: 16.5px;
            font-weight: 700;
            letter-spacing: 0.2px;
        }
        .pda-header-actions {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .pda-print-btn {
            background: #10b981;
            color: #fff;
            border: none;
            border-radius: 8px;
            padding: 7px 14px;
            font-size: 12.5px;
            font-weight: 700;
            cursor: pointer;
            transition: background 0.18s ease, transform 0.15s ease;
        }
        .pda-print-btn:hover {
            background: #059669;
            transform: translateY(-1px);
        }
        .pda-close-btn {
            background: rgba(255, 255, 255, 0.14);
            color: #fff;
            border: 1px solid rgba(255, 255, 255, 0.25);
            border-radius: 8px;
            width: 35px;
            height: 35px;
            font-size: 19px;
            line-height: 1;
            cursor: pointer;
            transition: transform 0.18s ease, background 0.18s ease;
        }
        .pda-close-btn:hover {
            background: rgba(239, 68, 68, 0.88);
            transform: rotate(90deg);
        }

        .pda-body {
            padding: 20px 24px;
            overflow-y: auto;
            flex: 1;
            display: flex;
            flex-direction: column;
        }
        .pda-body.pda-centered-mode {
            justify-content: center;
            align-items: center;
        }

        .pda-animate-panel {
            animation: pdaPanelIn 0.28s ease both;
            width: 100%;
        }
        .pda-body.pda-centered-mode .pda-animate-panel {
            width: auto;
            max-width: 720px;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        /* Single Searchable Combobox */
        .pda-controls {
            display: flex;
            gap: 12px;
            align-items: flex-end;
            margin-bottom: 18px;
            flex-wrap: wrap;
            width: 100%;
        }
        .pda-controls.pda-controls-center {
            max-width: 680px;
            background: #ffffff;
            padding: 28px 26px;
            border-radius: 14px;
            border: 1px solid #cbd5e1;
            box-shadow: 0 18px 40px rgba(15, 23, 42, 0.1);
            margin-bottom: 0;
        }
        .pda-center-title {
            width: 100%;
            text-align: center;
            margin-bottom: 8px;
        }
        .pda-center-title h6 {
            margin: 0 0 4px;
            font-size: 18px;
            font-weight: 800;
            color: #0f172a;
        }
        .pda-center-title small {
            color: #64748b;
            font-size: 12.5px;
        }

        .pda-combo-wrap {
            position: relative;
            flex: 1;
            min-width: 280px;
        }
        .pda-combo-wrap label {
            display: block;
            font-size: 12px;
            font-weight: 700;
            color: #334155;
            margin-bottom: 6px;
        }
        .pda-combo-input {
            width: 100%;
            height: 44px;
            border: 1.5px solid #94a3b8;
            border-radius: 9px;
            padding: 0 38px 0 14px;
            font-size: 14px;
            background: #f8fafc;
            outline: none;
            transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }
        .pda-combo-input:focus {
            border-color: #2563eb;
            background: #ffffff;
            box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.14);
        }
        .pda-combo-clear {
            position: absolute;
            right: 9px;
            bottom: 9px;
            border: none;
            background: transparent;
            color: #64748b;
            font-size: 18px;
            cursor: pointer;
            display: none;
            padding: 2px 6px;
        }
        .pda-combo-clear:hover { color: #ef4444; }
        .pda-combo-list {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            margin-top: 5px;
            max-height: 290px;
            overflow-y: auto;
            background: #ffffff;
            border: 1px solid #cbd5e1;
            border-radius: 9px;
            box-shadow: 0 16px 34px rgba(15, 23, 42, 0.2);
            z-index: 100001;
            display: none;
        }
        .pda-combo-item {
            padding: 9px 14px;
            font-size: 13.5px;
            color: #1e293b;
            cursor: pointer;
            border-bottom: 1px solid #f1f5f9;
        }
        .pda-combo-item:last-child { border-bottom: none; }
        .pda-combo-item:hover,
        .pda-combo-item.pda-active {
            background: #eff6ff;
            color: #1d4ed8;
            font-weight: 600;
        }
        .pda-combo-empty {
            padding: 12px;
            font-size: 13px;
            color: #64748b;
            text-align: center;
        }

        /* KPIs */
        .pda-kpis {
            max-width: 1060px;
            width: 100%;
            margin: 0 auto 18px auto;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
            gap: 11px;
        }
        .pda-kpi {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-left: 4px solid #2563eb;
            border-radius: 9px;
            padding: 11px 14px;
            box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
        }
        .pda-kpi .k-label { font-size: 10.5px; color: #64748b; text-transform: uppercase; font-weight: 700; }
        .pda-kpi .k-val { font-size: 16.5px; font-weight: 800; color: #0f172a; margin-top: 3px; }

        /* Section Cards for 3 Tables (narrower table width, modal stays full-screen) */
        .pda-section {
            max-width: 1060px;
            width: 100%;
            margin: 0 auto 20px auto;
            border-radius: 10px;
            overflow: hidden;
            border: 1px solid #cbd5e1;
            background: #ffffff;
        }
        .pda-section-head {
            padding: 10px 14px;
            font-size: 13px;
            font-weight: 800;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 8px;
        }
        .pda-sec-paid .pda-section-head {
            background: #bbf7d0;
            color: #14532d;
            border-bottom: 1px solid #86efac;
        }
        .pda-sec-part .pda-section-head {
            background: #fef08a;
            color: #713f12;
            border-bottom: 1px solid #fde047;
        }
        .pda-sec-unpaid .pda-section-head {
            background: #fecaca;
            color: #7f1d1d;
            border-bottom: 1px solid #fca5a5;
        }

        /* Row Colors */
        .pda-inv-paid { background: #dcfce7 !important; font-weight: 700; }
        .pda-sub-paid { background: #f0fdf4 !important; color: #166534; font-size: 12.2px; }

        .pda-inv-part { background: #fef9c3 !important; font-weight: 700; }
        .pda-sub-part { background: #fefce8 !important; color: #854d0e; font-size: 12.2px; }

        .pda-inv-unpaid { background: #fee2e2 !important; font-weight: 700; }

        .pda-sub-row td:first-child {
            padding-left: 24px;
            opacity: 0.85;
        }
        .pda-badge-paid {
            background: #16a34a;
            color: #fff;
            padding: 2px 8px;
            border-radius: 999px;
            font-size: 10.5px;
            font-weight: 700;
        }
        .pda-badge-part {
            background: #ca8a04;
            color: #fff;
            padding: 2px 8px;
            border-radius: 999px;
            font-size: 10.5px;
            font-weight: 700;
        }
        .pda-badge-unpaid {
            background: #dc2626;
            color: #fff;
            padding: 2px 8px;
            border-radius: 999px;
            font-size: 10.5px;
            font-weight: 700;
        }
        .pda-badge-cancel {
            background: #991b1b;
            color: #fecaca;
            border: 1px solid #ef4444;
            padding: 2px 8px;
            border-radius: 999px;
            font-size: 10.5px;
            font-weight: 800;
            letter-spacing: 0.3px;
        }
        .pda-pdc-flag {
            background: #dbeafe;
            color: #1d4ed8;
            font-size: 10px;
            font-weight: 700;
            padding: 1px 5px;
            border-radius: 4px;
            margin-left: 4px;
        }
        .pda-mapped-tag {
            font-size: 10px;
            color: #475569;
            font-weight: 500;
            display: block;
        }
        .pda-loading {
            text-align: center;
            padding: 48px 16px;
            color: #334155;
            font-weight: 600;
            font-size: 15px;
        }

        /* Dedicated Print Container (cloned only during print) */
        #pda-print-root {
            display: none;
        }

        @page {
            size: A4 portrait;
            margin: 10mm;
        }
        @media print {
            html, body {
                height: auto !important;
                overflow: visible !important;
                background: #ffffff !important;
            }
            #pda-backdrop {
                display: none !important;
            }
            body > :not(#pda-print-root) {
                display: none !important;
            }
            #pda-print-root {
                position: fixed !important;
                inset: 0 !important;
                z-index: 2147483647 !important;
                display: block !important;
                width: 100% !important;
                background: #ffffff !important;
                font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
                color: #0f172a;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
            }
            #pda-print-root * {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
            }
            #pda-print-root .pda-print-title {
                display: block !important;
                margin-bottom: 10px;
                border-bottom: 2px solid #0f172a;
                padding-bottom: 6px;
            }
            #pda-print-root .pda-print-title h4 {
                margin: 0 0 3px;
                font-size: 15px;
            }
            #pda-print-root .pda-print-title p {
                margin: 0;
                font-size: 11px;
                color: #475569;
            }
            #pda-print-root .pda-kpis {
                grid-template-columns: repeat(3, 1fr) !important;
                gap: 6px !important;
                margin-bottom: 10px !important;
            }
            #pda-print-root .pda-kpi {
                padding: 6px 8px !important;
                box-shadow: none !important;
            }
            #pda-print-root .pda-kpi .k-val {
                font-size: 12.5px !important;
            }
            #pda-print-root .pda-section {
                margin-bottom: 12px !important;
                break-inside: auto;
            }
            #pda-print-root tr {
                break-inside: avoid;
                page-break-inside: avoid;
            }
            #pda-print-root th,
            #pda-print-root td {
                font-size: 9px !important;
                padding: 3px 4px !important;
            }
            #pda-print-root .table-responsive {
                overflow: visible !important;
            }
        }
    `;
    document.head.appendChild(style);

    // ---------------- Helpers ----------------
    function parseNum(text) {
        if (!text) return 0;
        const cleaned = String(text).replace(/,/g, '').replace(/[^\d.-]/g, '');
        const n = parseFloat(cleaned);
        return Number.isFinite(n) ? n : 0;
    }

    function formatMoney(num) {
        return Number(num || 0).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function stripRep(rawCustomer) {
        return String(rawCustomer || '')
            .replace(/\[[^\]]*\]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function normalizeKey(str) {
        return String(str || '')
            .toLowerCase()
            .replace(/\s+/g, ' ')
            .trim();
    }

    function mapInvoiceNo(sysInv) {
        const key = String(sysInv || '').trim();
        return Object.prototype.hasOwnProperty.call(INVOICE_NO_MAP, key)
            ? String(INVOICE_NO_MAP[key]).trim()
        : key;
    }

    function getTodayDateStr() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function diffDays(startStr, endStr) {
        if (!startStr || !endStr) return null;
        const s = new Date(startStr.trim() + 'T00:00:00');
        const e = new Date(endStr.trim() + 'T00:00:00');
        if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return null;
        return Math.round((e - s) / 86400000);
    }

    function mapPaymentType(typeRaw, bankRaw) {
        const t = String(typeRaw || '').trim().toUpperCase();
        const b = String(bankRaw || '').trim().toUpperCase();
        if (t === 'CASH' && b === 'CASH') return 'CASH';
        if (t === 'BANK' && b === 'CASH') return 'ONLINE';
        return t || '-';
    }

    function parseHtmlDoc(htmlText) {
        return new DOMParser().parseFromString(htmlText, 'text/html');
    }

    function escapeHtml(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // ---------------- Print Handler (Reliable A4 PDF Preview) ----------------
    function printReportAsA4Pdf() {
        const reportContainer = document.getElementById('pda-report-container');
        if (!reportContainer || !reportContainer.innerHTML.trim()) {
            alert('Please select a customer first to generate the report.');
            return;
        }

        let printRoot = document.getElementById('pda-print-root');
        if (!printRoot) {
            printRoot = document.createElement('div');
            printRoot.id = 'pda-print-root';
            document.body.appendChild(printRoot);
        }

        // Remove any old iframe fallback
        const oldFrame = document.getElementById('pda-print-iframe');
        if (oldFrame) oldFrame.remove();

        const iframe = document.createElement('iframe');
        iframe.id = 'pda-print-iframe';
        iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow.document;
        const cssText = style.textContent;
        doc.open();
        doc.write(`<!doctype html><html><head><meta charset="utf-8"><title>Payment Days Report</title><style>${cssText}
            body { margin: 0; padding: 8mm; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .pda-print-title { display: block !important; margin-bottom: 10px; border-bottom: 2px solid #0f172a; padding-bottom: 6px; }
            .pda-section { max-width: 100% !important; margin-bottom: 12px !important; }
            .pda-kpis { max-width: 100% !important; grid-template-columns: repeat(3, 1fr) !important; }
            table th, table td { font-size: 9px !important; padding: 3px 4px !important; }
            tr { break-inside: avoid; page-break-inside: avoid; }
            @page { size: A4 portrait; margin: 8mm; }
        </style></head><body>${reportContainer.innerHTML}</body></html>`);
        doc.close();

        const cleanupFrame = () => {
            setTimeout(() => {
                if (iframe && iframe.parentNode) iframe.remove();
            }, 800);
        };

        iframe.contentWindow.onafterprint = cleanupFrame;
        setTimeout(() => {
            try {
                iframe.contentWindow.focus();
                iframe.contentWindow.print();
            } catch (e) {
                printRoot.innerHTML = reportContainer.innerHTML;
                window.print();
                setTimeout(() => { printRoot.innerHTML = ''; }, 1200);
            }
            cleanupFrame();
        }, 180);
    }

    // ---------------- Data Fetchers ----------------
    async function fetchAllData() {
        const [payRes, pdcRes] = await Promise.all([
            fetch(PAYMENTS_URL, { credentials: 'include' }),
            fetch(PDC_URL, { credentials: 'include' })
        ]);

        if (!payRes.ok) throw new Error(`Payments fetch failed (${payRes.status})`);
        const payHtml = await payRes.text();
        const payDoc = parseHtmlDoc(payHtml);

        state.pdcMapByKey.clear();
        state.pdcMapByCheque.clear();
        if (pdcRes.ok) {
            const pdcHtml = await pdcRes.text();
            const pdcDoc = parseHtmlDoc(pdcHtml);
            const pdcRows = pdcDoc.querySelectorAll('#datatable tbody tr');
            pdcRows.forEach((tr) => {
                const tds = tr.querySelectorAll('td');
                if (tds.length < 7) return;
                const custClean = stripRep(tds[2].textContent);
                const cheque = tds[3].textContent.trim();
                const bank = tds[4].textContent.trim().toUpperCase();
                const depositDate = tds[5].textContent.trim();
                const amount = parseNum(tds[6].textContent);

                if (cheque) {
                    const key = `${normalizeKey(custClean)}|${cheque}|${bank}`;
                    if (!state.pdcMapByKey.has(key)) state.pdcMapByKey.set(key, []);
                    state.pdcMapByKey.get(key).push({ amount, depositDate });

                    if (!state.pdcMapByCheque.has(cheque)) state.pdcMapByCheque.set(cheque, []);
                    state.pdcMapByCheque.get(cheque).push({ custClean, bank, amount, depositDate });
                }
            });
        }

        const customerSet = new Set();
        const parsedRows = [];
        const trList = payDoc.querySelectorAll('#datatable tbody tr');

        trList.forEach((tr) => {
            const tds = tr.querySelectorAll('td');
            if (tds.length < 9) return;

            const sysInv = tds[0].textContent.trim();
            const displayInv = mapInvoiceNo(sysInv);
            const date = tds[1].textContent.trim();
            const rawCustomer = tds[2].textContent.replace(/\s+/g, ' ').trim();
            const customer = stripRep(rawCustomer);
            const billAmount = parseNum(tds[3].textContent);
            const typeRaw = tds[4].textContent.trim().toUpperCase();
            const cheque = tds[5].textContent.trim();
            const bankRaw = tds[6].textContent.trim().toUpperCase();
            let amount = parseNum(tds[7].textContent);
            let depositDate = tds[8].textContent.trim();
            let fromPdc = false;

            if (typeRaw === 'CHEQUE' && Math.abs(amount - 1.0) < 0.001 && cheque) {
                const key = `${normalizeKey(customer)}|${cheque}|${bankRaw}`;
                const matched = state.pdcMapByKey.get(key) || state.pdcMapByCheque.get(cheque);
                if (matched && matched.length > 0) {
                    const hit = matched[0];
                    amount = hit.amount;
                    if (!depositDate && hit.depositDate) depositDate = hit.depositDate;
                    fromPdc = true;
                }
            }

            const paymentType = mapPaymentType(typeRaw, bankRaw);
            const days = diffDays(date, depositDate);

            if (customer) customerSet.add(customer);

            parsedRows.push({
                sysInv,
                inv: displayInv,
                date,
                customer,
                billAmount,
                typeRaw,
                paymentType,
                cheque,
                bankRaw,
                amount,
                depositDate,
                days,
                fromPdc
            });
        });

        state.rows = parsedRows;
        state.customers = Array.from(customerSet).sort((a, b) => a.localeCompare(b));
        state.loaded = true;
    }

    // ---------------- UI Construction ----------------
    function injectModal() {
        if (document.getElementById('pda-backdrop')) return;

        const backdrop = document.createElement('div');
        backdrop.id = 'pda-backdrop';
        backdrop.innerHTML = `
            <div id="pda-modal" role="dialog" aria-modal="true">
                <div class="pda-header">
                    <h5><i class="fas fa-chart-line"></i> Customer Payment Days Analyzer</h5>
                    <div class="pda-header-actions">
                        <button type="button" class="pda-print-btn" id="pda-print-btn" title="Print / Save as A4 PDF">
                            <i class="fas fa-file-pdf"></i> Print A4 / PDF
                        </button>
                        <button type="button" class="pda-close-btn" id="pda-close" title="Close">&times;</button>
                    </div>
                </div>
                <div class="pda-body pda-centered-mode" id="pda-body">
                    <div class="pda-loading">Loading data...</div>
                </div>
            </div>
        `;
        document.body.appendChild(backdrop);

        document.getElementById('pda-close').addEventListener('click', closeModalAnimated);
        document.getElementById('pda-print-btn').addEventListener('click', printReportAsA4Pdf);
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) closeModalAnimated();
        });
    }

    function openModalAnimated() {
        injectModal();
        const backdrop = document.getElementById('pda-backdrop');
        backdrop.classList.remove('pda-closing');
        void backdrop.offsetWidth;
        backdrop.classList.add('pda-open');
    }

    function closeModalAnimated() {
        const backdrop = document.getElementById('pda-backdrop');
        if (!backdrop || !backdrop.classList.contains('pda-open')) return;
        backdrop.classList.remove('pda-open');
        backdrop.classList.add('pda-closing');
        setTimeout(() => {
            backdrop.classList.remove('pda-closing');
        }, 210);
    }

    function renderSelectorView() {
        const body = document.getElementById('pda-body');
        const hasSelection = Boolean(state.selectedCustomer);
        body.classList.toggle('pda-centered-mode', !hasSelection);

        body.innerHTML = `
            <div class="pda-animate-panel">
                <div class="pda-controls ${hasSelection ? '' : 'pda-controls-center'}">
                    ${hasSelection ? '' : `
                        <div class="pda-center-title">
                            <h6>Select a Customer</h6>
                            <small>Type below to filter from ${state.customers.length} customers</small>
                        </div>
                    `}
                    <div class="pda-combo-wrap">
                        <label for="pda-customer-input">Customer (${state.customers.length}) — Type to filter</label>
                        <input type="text" id="pda-customer-input" class="pda-combo-input"
                               value="${escapeHtml(state.selectedCustomer)}"
                               placeholder="Type pharmacy / customer name..." autocomplete="off">
                        <button type="button" id="pda-combo-clear" class="pda-combo-clear" title="Clear"
                                style="display:${hasSelection ? 'block' : 'none'};">&times;</button>
                        <div id="pda-combo-list" class="pda-combo-list"></div>
                    </div>
                    <div>
                        <button type="button" id="pda-reload-btn" class="btn btn-outline-secondary btn-sm" style="height:44px;">
                            <i class="fas fa-sync-alt"></i> Reload
                        </button>
                    </div>
                </div>
                <div id="pda-report-container"></div>
            </div>
        `;

        const inputEl = document.getElementById('pda-customer-input');
        const listEl = document.getElementById('pda-combo-list');
        const clearBtn = document.getElementById('pda-combo-clear');
        const reloadBtn = document.getElementById('pda-reload-btn');

        function renderComboOptions(filterText) {
            const q = String(filterText || '').trim().toLowerCase();
            const matches = q
            ? state.customers.filter(c => c.toLowerCase().includes(q))
            : state.customers;

            if (matches.length === 0) {
                listEl.innerHTML = `<div class="pda-combo-empty">No matching customers</div>`;
            } else {
                listEl.innerHTML = matches
                    .map(c => `<div class="pda-combo-item" data-name="${escapeHtml(c)}">${escapeHtml(c)}</div>`)
                    .join('');
            }
            listEl.style.display = 'block';
        }

        function selectCustomer(name) {
            state.selectedCustomer = name;
            renderSelectorView();
            if (name) {
                renderCustomerReport(name);
            } else {
                setTimeout(() => {
                    const inp = document.getElementById('pda-customer-input');
                    if (inp) inp.focus();
                }, 40);
            }
        }

        inputEl.addEventListener('focus', () => renderComboOptions(inputEl.value));
        inputEl.addEventListener('input', () => {
            clearBtn.style.display = inputEl.value ? 'block' : 'none';
            renderComboOptions(inputEl.value);
        });

        listEl.addEventListener('mousedown', (e) => {
            const item = e.target.closest('.pda-combo-item');
            if (!item) return;
            e.preventDefault();
            selectCustomer(item.getAttribute('data-name'));
        });

        inputEl.addEventListener('blur', () => {
            setTimeout(() => { listEl.style.display = 'none'; }, 150);
        });

        clearBtn.addEventListener('click', () => {
            selectCustomer('');
        });

        reloadBtn.addEventListener('click', async () => {
            body.classList.add('pda-centered-mode');
            body.innerHTML = `<div class="pda-loading"><i class="fas fa-spinner fa-spin"></i> Refreshing records...</div>`;
            state.loaded = false;
            await loadAndRender();
        });

        if (!hasSelection) {
            setTimeout(() => inputEl.focus(), 60);
        }
    }

    function buildTableRows(invoices, statusKey) {
        const invCls = statusKey === 'paid' ? 'pda-inv-paid' : statusKey === 'part' ? 'pda-inv-part' : 'pda-inv-unpaid';
        const subCls = statusKey === 'paid' ? 'pda-sub-paid' : statusKey === 'part' ? 'pda-sub-part' : 'pda-sub-row';

        return invoices.map((invObj) => {
            const mappedNote = invObj.sysInv !== invObj.inv
            ? `<span class="pda-mapped-tag">Sys: ${escapeHtml(invObj.sysInv)}</span>`
                : '';

            const isCancelled = Math.abs(invObj.billAmount) < 0.001;
            const badge = isCancelled
                ? `<span class="pda-badge-cancel">CANCEL INV.</span>`
                : statusKey === 'paid'
                    ? `<span class="pda-badge-paid">FULLY PAID</span>`
                    : statusKey === 'part'
                        ? `<span class="pda-badge-part">BAL ${formatMoney(invObj.balance)}</span>`
                        : `<span class="pda-badge-unpaid">UNPAID</span>`;

            let html = `
                <tr class="${invCls}">
                    <td>${escapeHtml(invObj.inv)}${mappedNote}</td>
                    <td>${escapeHtml(invObj.date)}</td>
                    <td>${escapeHtml(invObj.customer)}</td>
                    <td class="text-right">${formatMoney(invObj.billAmount)}</td>
                    <td>${badge}</td>
                    <td></td>
                    <td></td>
                    <td class="text-right">${formatMoney(invObj.paidSum)}</td>
                    <td>${escapeHtml(invObj.lastDepositDate)}</td>
                    <td class="text-right">${escapeHtml(invObj.finalDaysDisplay)}</td>
                </tr>
            `;

            invObj.payments.forEach((p) => {
                const pdcTag = p.fromPdc ? `<span class="pda-pdc-flag" title="Fetched from PDC report">PDC</span>` : '';
                html += `
                    <tr class="pda-sub-row ${subCls}">
                        <td>↳ ${escapeHtml(invObj.inv)}</td>
                        <td>${escapeHtml(p.date)}</td>
                        <td>Payment Sub-row</td>
                        <td class="text-right"></td>
                        <td>${escapeHtml(p.paymentType)}</td>
                        <td>${escapeHtml(p.cheque)}</td>
                        <td>${escapeHtml(p.bankRaw)}</td>
                        <td class="text-right">${formatMoney(p.amount)}${pdcTag}</td>
                        <td>${escapeHtml(p.depositDate)}</td>
                        <td class="text-right">${p.days !== null ? p.days + ' d' : '-'}</td>
                    </tr>
                `;
            });

            return html;
        }).join('');
    }

    function buildSectionHtml(title, statusKey, invoices, secClass) {
        const billSum = invoices.reduce((a, x) => a + x.billAmount, 0);
        const paidSum = invoices.reduce((a, x) => a + x.paidSum, 0);
        const balSum = billSum - paidSum;

        return `
            <div class="pda-section ${secClass}">
                <div class="pda-section-head">
                    <span>${title} (${invoices.length})</span>
                    <span style="font-size:11.5px; font-weight:700;">
                        Bill: ${formatMoney(billSum)} | Paid: ${formatMoney(paidSum)} | Bal: ${formatMoney(balSum)}
                    </span>
                </div>
                <div class="table-responsive">
                    <table class="table table-bordered table-sm mb-0" style="width:100%;">
                        <thead class="thead-light">
                            <tr>
                                <th>INV #</th>
                                <th>DATE</th>
                                <th>CUSTOMER</th>
                                <th class="text-right">BILL AMOUNT</th>
                                <th>TYPE / STATUS</th>
                                <th>CHEQUE</th>
                                <th>BANK</th>
                                <th class="text-right">AMOUNT</th>
                                <th>DEPOSIT DATE</th>
                                <th class="text-right">DAYS</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${invoices.length ? buildTableRows(invoices, statusKey) : '<tr><td colspan="10" class="text-center text-muted">No invoices</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function renderCustomerReport(customerName) {
        const container = document.getElementById('pda-report-container');
        const custRows = state.rows.filter(r => r.customer === customerName);
        const todayStr = getTodayDateStr();

        const invMap = new Map();
        custRows.forEach((r) => {
            if (!invMap.has(r.sysInv)) {
                invMap.set(r.sysInv, {
                    sysInv: r.sysInv,
                    inv: r.inv,
                    date: r.date,
                    customer: r.customer,
                    billAmount: r.billAmount,
                    payments: []
                });
            }
            const grp = invMap.get(r.sysInv);
            if (r.billAmount > grp.billAmount) grp.billAmount = r.billAmount;
            if (r.amount > 0 || r.paymentType !== '-' || r.cheque || r.depositDate) {
                grp.payments.push(r);
            }
        });

        const allInvoices = Array.from(invMap.values()).sort((a, b) =>
                                                             a.inv.localeCompare(b.inv, undefined, { numeric: true, sensitivity: 'base' })
                                                            );

        const fullyPaidList = [];
        const partPaidList = [];
        const unpaidList = [];
        const settlementDaysList = [];

        let totalBill = 0;
        let totalPaid = 0;
        let partBalanceSum = 0;
        let unpaidBalanceSum = 0;

        allInvoices.forEach((invObj) => {
            invObj.payments.sort((a, b) => (a.depositDate || a.date).localeCompare(b.depositDate || b.date));
            const paidSum = invObj.payments.reduce((acc, p) => acc + p.amount, 0);
            const balance = invObj.billAmount - paidSum;
            const isFullyPaid = balance < 5.0;

            invObj.paidSum = paidSum;
            invObj.balance = balance;
            invObj.lastDepositDate = invObj.payments.length
                ? (invObj.payments[invObj.payments.length - 1].depositDate || '')
            : '';
            invObj.finalDaysDisplay = '-';

            totalBill += invObj.billAmount;
            totalPaid += paidSum;

            if (isFullyPaid) {
                if (invObj.payments.length > 0) {
                    const lastPay = invObj.payments[invObj.payments.length - 1];
                    const d = diffDays(invObj.date, lastPay.depositDate || lastPay.date);
                    if (d !== null) {
                        invObj.finalDaysDisplay = `${d} d`;
                        settlementDaysList.push(d);
                    }
                }
                fullyPaidList.push(invObj);
            } else if (paidSum > 0) {
                const ageDays = diffDays(invObj.date, todayStr);
                invObj.finalDaysDisplay = ageDays !== null ? `${ageDays} d` : '-';
                partBalanceSum += balance;
                partPaidList.push(invObj);
            } else {
                const ageDays = diffDays(invObj.date, todayStr);
                invObj.finalDaysDisplay = ageDays !== null ? `${ageDays} d` : '-';
                unpaidBalanceSum += balance;
                unpaidList.push(invObj);
            }
        });

        const totalOutstanding = partBalanceSum + unpaidBalanceSum;
        const avgDays = settlementDaysList.length
        ? (settlementDaysList.reduce((a, b) => a + b, 0) / settlementDaysList.length).toFixed(1)
        : '0.0';

        const printedAt = new Date().toLocaleString();

        container.innerHTML = `
            <div class="pda-animate-panel">
                <div class="pda-print-title">
                    <h4>Customer Payment Days Analyzer — ${escapeHtml(customerName)}</h4>
                    <p>Generated on: ${escapeHtml(printedAt)} | Total Invoices: ${allInvoices.length} | Avg. Settlement Days: ${avgDays} days | Total Outstanding: ${formatMoney(totalOutstanding)}</p>
                </div>

                <div class="pda-kpis">
                    <div class="pda-kpi">
                        <div class="k-label">Total Invoices (A–Z)</div>
                        <div class="k-val">${allInvoices.length}</div>
                    </div>
                    <div class="pda-kpi" style="border-left-color:#16a34a;">
                        <div class="k-label">Fully Paid (&lt; Rs. 5)</div>
                        <div class="k-val">${fullyPaidList.length}</div>
                    </div>
                    <div class="pda-kpi" style="border-left-color:#ca8a04;">
                        <div class="k-label">Part Paid</div>
                        <div class="k-val">${partPaidList.length}</div>
                    </div>
                    <div class="pda-kpi" style="border-left-color:#dc2626;">
                        <div class="k-label">Unpaid</div>
                        <div class="k-val">${unpaidList.length}</div>
                    </div>
                    <div class="pda-kpi" style="border-left-color:#e11d48; background:#fff1f2;">
                        <div class="k-label">Total Outstanding (Part + Unpaid)</div>
                        <div class="k-val" style="color:#9f1239;">${formatMoney(totalOutstanding)}</div>
                    </div>
                    <div class="pda-kpi" style="border-left-color:#9333ea;">
                        <div class="k-label">Avg. Settlement Days</div>
                        <div class="k-val">${avgDays} days</div>
                    </div>
                    <div class="pda-kpi" style="border-left-color:#0284c7;">
                        <div class="k-label">Total Billed / Paid</div>
                        <div class="k-val" style="font-size:13px;">${formatMoney(totalBill)} / ${formatMoney(totalPaid)}</div>
                    </div>
                </div>

                ${buildSectionHtml('FULLY PAID INVOICES', 'paid', fullyPaidList, 'pda-sec-paid')}
                ${buildSectionHtml('PART PAID INVOICES (DAYS = TODAY - INV DATE)', 'part', partPaidList, 'pda-sec-part')}
                ${buildSectionHtml('UNPAID INVOICES (DAYS = TODAY - INV DATE)', 'unpaid', unpaidList, 'pda-sec-unpaid')}
            </div>
        `;
    }

    async function loadAndRender() {
        const body = document.getElementById('pda-body');
        try {
            if (!state.loaded) {
                body.classList.add('pda-centered-mode');
                body.innerHTML = `<div class="pda-loading"><i class="fas fa-spinner fa-spin"></i> Fetching payments & PDC cheques...</div>`;
                await fetchAllData();
            }
            renderSelectorView();
            if (state.selectedCustomer) {
                renderCustomerReport(state.selectedCustomer);
            }
        } catch (err) {
            body.classList.add('pda-centered-mode');
            body.innerHTML = `<div class="alert alert-danger">Error: ${escapeHtml(err.message)}</div>`;
        }
    }

    function injectTriggerButton() {
        const toolbar = document.querySelector('.card-header .float-right');
        if (!toolbar || document.getElementById('pda-open-btn')) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'pda-open-btn';
        btn.className = 'btn btn-primary btn-sm mr-1';
        btn.innerHTML = '<i class="fas fa-chart-line"></i> Payment Days Analyze';
        btn.addEventListener('click', async () => {
            openModalAnimated();
            await loadAndRender();
        });

        toolbar.prepend(btn);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectTriggerButton);
    } else {
        injectTriggerButton();
    }
})();
