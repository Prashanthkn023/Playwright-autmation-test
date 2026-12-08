import {
  expect,
  Page,
  Response,
  test,
} from '@playwright/test';
import { CmsModuleNavigationPage } from '../../pages/CmsModuleNavigationPage';


// =================================================
// TYPES
// =================================================

type ApiResult = {
  method: string;
  url: string;
  status: number;
};


type ModuleLink = {
  name: string;
  linkName: string;
  aboutUs?: boolean;
};


// =================================================
// CONFIGURATION
// =================================================

const homeUrl: string =
  'https://gctp.in/chennai-home';


const modules: ModuleLink[] = [

  {
    name: 'Home',
    linkName: 'Home',
  },

  {
    name: 'City Profile',
    linkName: 'City Profile',
  },

  {
    name: 'City Map',
    linkName: 'City Map',
  },

  {
    name: 'News Updates',
    linkName: 'News',
  },

  {
    name: 'Media',
    linkName: 'Media',
  },

  {
    name: 'Contact Us',
    linkName: 'Contact Us',
  },


  // ===============================================
  // ABOUT US MODULES
  // ===============================================

  {
    name: 'GCTP',
    linkName: 'GCTP',
    aboutUs: true,
  },

  {
    name:
      'Message from Police Commissioner',

    linkName:
      'Message from Police Commissioner',

    aboutUs: true,
  },

  {
    name:
      'Message from Additional COP',

    linkName:
      'Message from Additional COP',

    aboutUs: true,
  },

  {
    name: 'Organogram',
    linkName: 'Organogram',
    aboutUs: true,
  },


  // ===============================================
  // OTHER MODULES
  // ===============================================

  {
    name: 'Feedback',
    linkName: 'Feedback',
  },

  {
    name: 'Complaints',
    linkName: 'Complaints',
  },

  {
    name: 'Site Map',
    linkName: 'Site Map',
  },

  {
    name: 'Privacy Policy',
    linkName: 'Privacy Policy',
  },

  {
    name: "FAQ'S",
    linkName: "FAQ'S",
  },
  

];

function isSuccessfulStatus(status: number): boolean {
  return (status >= 200 && status < 300) || status === 304;
}

function isKnownOptionalCityMapFailure(response: ApiResult): boolean {
  return (
    response.status === 404 &&
    response.method === 'GET' &&
    response.url.includes('GCTP_Station_Boundaries_V1')
  );
}

function isTargetApi(response: Response): boolean {
  const resourceType = response.request().resourceType();
  return resourceType === 'xhr' || resourceType === 'fetch';
}

async function waitForApis(page: Page): Promise<void> {
  try {
    await page.waitForLoadState('domcontentloaded', { timeout: 10000 });
  } catch {
    // API validation continues after the load timeout.
  }
  await page.waitForTimeout(2000);
}


// =================================================
// VALIDATE MODULE APIs
// =================================================

async function validateModuleApis(
  page: Page,

  moduleName: string,

  responses: ApiResult[]

): Promise<void> {

  await waitForApis(
    page
  );


  const uniqueResponses:
    ApiResult[] =

      Array.from(

        new Map<
          string,
          ApiResult
        >(

          responses.map(
            (
              response:
                ApiResult
            ) => [

              response.method +
              ' ' +
              response.url,

              response,

            ]
          )

        ).values()

      );


  const failedResponses:
    ApiResult[] =

      uniqueResponses.filter(
        (
          response:
            ApiResult
        ) =>
          !isSuccessfulStatus(response.status) &&
          !isKnownOptionalCityMapFailure(response)
      );


  // ===============================================
  // ONLY API VALIDATION OUTPUT
  // ===============================================

  console.log('');

  console.log(
    '========================================'
  );

  console.log(
    'API VALIDATION: ' +
    moduleName
  );

  console.log(
    '========================================'
  );


  for (
    const response
    of uniqueResponses
  ) {

    const result: string =

      (
        isSuccessfulStatus(response.status) ||
        isKnownOptionalCityMapFailure(response)
      )

        ? 'PASS'

        : 'FAIL';


    console.log(

      result +

      ' | ' +

      moduleName +

      ' | ' +

      response.status +

      ' | ' +

      response.method +

      ' | ' +

      response.url

    );

  }


  console.log(
    '========================================'
  );


  expect(
    failedResponses,
    moduleName +
    ' has failed API responses'
  ).toHaveLength(
    0
  );

}


// =================================================
// MAIN TEST
// =================================================

test.setTimeout(240000);

test(

  'GCTP Complete End-to-End API Validation',

  async (
    {
      page,
    }
  ) => {


    // =============================================
    // STORE API RESPONSES
    // =============================================

    const responses:
      ApiResult[] = [];
    const moduleNavigationPage = new CmsModuleNavigationPage(page);


    // =============================================
    // HANDLE BROWSER DIALOGS SILENTLY
    // =============================================

    page.on(

      'dialog',

      async (
        dialog
      ) => {

        await dialog.dismiss();

      }

    );


    // =============================================
    // CAPTURE API RESPONSES
    // NO CONSOLE LOG HERE
    // =============================================

    page.on(

      'response',

      (
        response:
          Response
      ) => {

        if (
          !isTargetApi(
            response
          )
        ) {

          return;

        }


        const apiResult:
          ApiResult = {

            method:
              response
                .request()
                .method(),

            url:
              response.url(),

            status:
              response.status(),

          };


        responses.push(
          apiResult
        );

      }

    );


    // =============================================
    // LOOP THROUGH ALL MODULES
    // =============================================

    for (
      const module
      of modules
    ) {


      // ===========================================
      // CLEAR PREVIOUS MODULE API RESPONSES
      // ===========================================

      responses.length =
        0;


      // ===========================================
      // HOME MODULE
      // ===========================================

      if (
        module.name ===
        'Home'
      ) {
        await moduleNavigationPage.openHome(homeUrl);

      }


      // ===========================================
      // ABOUT US MODULE
      // ===========================================

      else if (
        module.aboutUs ===
        true
      ) {
        await moduleNavigationPage.openModule(
          homeUrl,
          module.name,
          module.linkName,
          true
        );

      }


      // ===========================================
      // NORMAL MODULE
      // ===========================================

      else {
        await moduleNavigationPage.openModule(
          homeUrl,
          module.name,
          module.linkName,
          false
        );

      }


      // ===========================================
      // VALIDATE MODULE APIs
      // ===========================================

      await validateModuleApis(

        page,

        module.name,

        responses

      );


      // ===========================================
      // ONLY COMPLETION OUTPUT
      // ===========================================

      console.log(

        module.name +
        ' completed successfully'

      );

    }

  }

);