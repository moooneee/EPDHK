angular.module('c3f8b9a2-6d41-4f7e-a9c5-2d14e8b73f60', [
    'core.services.WidgetAPI'
]).directive('hkEpduat', widgetComponent).filter('formatDBDateTime', formatDBDateTime);

function widgetComponent(WidgetAPI, $http, $window, $sce) {
    function widgetContainer(scope, element, params) {

        var api = new WidgetAPI(params);
        var config = api.getConfiguration();
        var agentId = config.displayName;

        var workRequestId = '';
        var workRequestIdAll = '';
        var acdGroups = '';
        var epdconfig = hkepduatConfiguration();
        var widgetApplicationUrl = epdconfig.widgetuatApplicationUrl;

        var crmconfig = hkepduatCRMConfiguration();
        var CRMUrl = crmconfig.CRMuatUrl;
        var selectedRecordForCRM = {};

        //Get wrapup code
        $http.get(widgetApplicationUrl + '/api/getwrapupcode', { params: {} })
            .then(function (response) {
                // 成功获取数据
                scope.wrapupcodes = response.data;

            }, function (error) {
                // 错误处理
                console.error('Error fetching data:', error);
            });

        $http.get(widgetApplicationUrl + '/api/getacdgroup', { params: {} })
            .then(function (response) {
                // 成功获取数据
                acdGroups = response.data;
            }, function (error) {
                // 错误处理
                console.error('Error fetching data:', error);
            });

        api.onDataEvent('onAnyInteractionEvent', function (data) {
            console.log("onAnyInteractionEvent: ", data);
            console.log("Existing workRequestId = " + workRequestId);
            console.log("New workRequestId = " + data.workRequestId);

            // If not equal then this is a new call
            if (data.workRequestId != null && data.workRequestId != undefined) {
                //20250704 因为截取UCID后10位还是会有重复的情况，改为截取6-10位和16-20位拼接为一个字符串
                const tempWorkRequestId = data.workRequestId.substring(5, 10) + data.workRequestId.substring(15, 20);
                console.log("tempWorkRequestId = " + tempWorkRequestId);
                if (workRequestId != tempWorkRequestId) {
                    const format = formatDateTime();
                    const now = new Date().toISOString();

                    scope.curCalDateTime = format(now);
                    scope.curCalMedia = 'Phone';
                    if (data.direction == 'OUTGOING') {
                        scope.curCalDir = 'Out';
                        scope.curCalCallerID = data.destinationAddress;
                    } else {
                        scope.curCalDir = 'In';
                        scope.curCalCallerID = data.originatingAddress;

                        if (data.destinationAddress === null) {
                            console.log("data.destinationAddress is null")
                        } else {
                            console.log("data.destinationAddress is " + data.destinationAddress)
                            const acdGroup = acdGroups.find(group => group.acd === data.destinationAddress);
                            if (acdGroup && acdGroup.display_name !== undefined) {
                                scope.curCalACDGroup = acdGroup.display_name || "";
                                scope.curCalLang = acdGroup.language || "";
                            } else {
                                scope.curCalACDGroup = "";
                                scope.curCalLang = "";
                            }

                        }

                    };

                    scope.curCalAgentID = agentId;
                    // scope.curCalCaseID = '';
                    scope.curCalGender = '';
                    // scope.curCalLang = '';
                    scope.curCalName = '';
                    scope.curCalNameCN = '';
                    scope.curCalTelM = '';
                    scope.curCalTelD = '';
                    scope.curCalTelN = '';
                    scope.curCalFax = '';
                    scope.curCalEmail = '';
                    scope.curWrapupCode = '';
                    // scope.curCalACDGroup = '';
                    //最后要将workRequestId赋值
                    //因为每通电话有多个OnInteractionEvent，我们只处理其中的一个
                    workRequestIdAll = data.workRequestId;
                    //20250704 因为截取UCID后10位还是会有重复的情况，改为截取6-10位和16-20位拼接为一个字符串
                    const callIDPart1 = workRequestIdAll.substring(5, 10); // 第6到10位
                    const callIDPart2 = workRequestIdAll.substring(15, 20); // 第16到20位
                    // workRequestId = workRequestIdAll.slice(-10);
                    workRequestId = callIDPart1 + callIDPart2;

                    const apiUrl = widgetApplicationUrl + '/api/insetcallinfobycallid';
                    const payload = {
                        call_id: workRequestId,
                        call_date_time: scope.curCalDateTime,
                        media: 'Phone',
                        dir: scope.curCalDir,
                        caller_id: scope.curCalCallerID,
                        agent: scope.curCalAgentID,
                        acd_group: scope.curCalACDGroup,
                        language: scope.curCalLang
                    };

                    fetch(apiUrl, {
                        method: 'POST', // 请求方法
                        headers: {
                            'Content-Type': 'application/json', // 指定内容类型
                        },
                        body: JSON.stringify(payload) // 将JavaScript对象转换为JSON字符串
                    })
                        .then(response => {
                            if (!response.ok) {
                                throw new Error(`HTTP error! status: ${response.status}`);
                            }
                        })
                        .then(data => {
                            console.log('Success:', data); // 处理成功的响应
                            scope.clear(); 
                            scope.searchCriteria.caller_id = scope.curCalCallerID;
                            scope.search();
                        })
                        .catch(error => {
                            console.error('Error:', error); // 处理错误
                        });


                }
            };
        });


        // called automatically when widget is destroyed
        element.on('$destroy', function () {
            api.unregister();
        });

        scope.callInfoResults = [];
        scope.callInfoResultsByCaseId = [];
        scope.searchQuery = '';

        scope.searchCriteria = {
            name: '',
            tel_d: '',
            fax: '',
            name_cn: '',
            tel_n: '',
            email: '',
            title: '',
            tel_m: '',
            agent: '',
            date_from: '',
            date_end: '',
            acd_group: '',
            meidia: '',
            caller_id: '',
            wrapup_code: '',
            case_id: '',
            call_id: ''

        };

        scope.advSearchCriteria = {
            title: '',
            name: '',
            name_cn: '',
            email: '',
            date_from: '',
            time_from: '',
            date_end: '',
            time_end: '',
            agent: '',
            dir: '',
            caller_id: '',
            case_id: '',
            language: ''
        };

        scope.options = [
            { label: 'Mr', value: 'Mr' },
            { label: 'Mrs', value: 'Mrs' },
            { label: 'Miss', value: 'Miss' },
            { label: 'Ms', value: 'Ms' },
            { label: 'All', value: 'All' }
        ];

        scope.searchCriteria.title = 'All';
        scope.case_id_disp = '';

        scope.search = function () {
            scope.callInfoResultsByCaseId = [];
            scope.case_id_disp = '';
            // 调用 REST API
            $http.get(widgetApplicationUrl + '/api/getcallinfo', { params: { query: scope.searchCriteria } })
                .then(function (response) {
                    // 成功获取数据

                    scope.callInfoResults = (response.data || []).map(function (record) {
                        return {
                            //Multiple case id includes <br>, need use trustAsHtml to make it woking
                            case_id: $sce.trustAsHtml(record.case_id),
                            call_date_time: record.call_date_time,
                            media: record.media,
                            dir: record.dir,
                            agent: record.agent,
                            caller_id: record.caller_id,
                            title: record.title,
                            name: record.name,
                            name_cn: record.name_cn,
                            tel_m: record.tel_m,
                            tel_d: record.tel_d,
                            tel_n: record.tel_n,
                            fax: record.fax,
                            email: record.email,
                            acd_group: record.acd_group,
                            language: record.language,
                            call_id: record.call_id,
                            wrapup_code: record.wrapup_code,
                            case_id_old: record.case_id_old

                        };
                    });

                }, function (error) {
                    // 错误处理
                    console.error('Error fetching data:', error);
                });

        };

        scope.reminder = function () {
            scope.callInfoResultsByCaseId = [];
            scope.case_id_disp = '';

            $http.get(widgetApplicationUrl + '/api/getcallinfobyblankwrapupcode', { params: { } })
                .then(function (response) {
                    scope.callInfoResults = (response.data || []).map(function (record) {
                        return {
                            case_id: $sce.trustAsHtml(record.case_id),
                            call_date_time: record.call_date_time,
                            media: record.media,
                            dir: record.dir,
                            agent: record.agent,
                            caller_id: record.caller_id,
                            title: record.title,
                            name: record.name,
                            name_cn: record.name_cn,
                            tel_m: record.tel_m,
                            tel_d: record.tel_d,
                            tel_n: record.tel_n,
                            fax: record.fax,
                            email: record.email,
                            acd_group: record.acd_group,
                            language: record.language,
                            call_id: record.call_id,
                            wrapup_code: record.wrapup_code,
                            case_id_old: record.case_id_old
                        };
                    });
                }, function (error) {
                    console.error('Error fetching data:', error);
                });
        };


        scope.clear = function () {
            scope.searchCriteria.name = '';
            scope.searchCriteria.tel_d = '';
            scope.searchCriteria.fax = '';
            scope.searchCriteria.name_cn = '';
            scope.searchCriteria.tel_n = '';
            scope.searchCriteria.email = '';
            scope.searchCriteria.title = 'All';
            scope.searchCriteria.tel_m = '';
            scope.searchCriteria.agent = '';
            scope.searchCriteria.date_from = '';
            scope.searchCriteria.date_end = '';
            scope.searchCriteria.acd_group = '';
            scope.searchCriteria.meidia = '';
            scope.searchCriteria.caller_id = '';
            scope.searchCriteria.wrapup_code = '';
            scope.searchCriteria.case_id = '';
            scope.searchCriteria.call_id = '';
            scope.callInfoResults = [];
            scope.callInfoResultsByCaseId = [];
            scope.case_id_disp = '';
            scope.searchCriteria.media = '';
        };

        scope.advSearch = function () {
            scope.callInfoResultsByCaseId = [];

            // 调用 REST API
            $http.get(widgetApplicationUrl + '/api/getadvancedcallinfo', { params: { query: scope.advSearchCriteria } })
                .then(function (response) {
                    // 成功获取数据
                    console.log(response.data);
                    scope.callInfoResults = response.data;

                }, function (error) {
                    // 错误处理
                    console.error('Error fetching data:', error);
                });

        };

        scope.advClear = function () {

            scope.advSearchCriteria.name = '';
            scope.advSearchCriteria.name_cn = '';
            scope.advSearchCriteria.email = '';
            scope.advSearchCriteria.date_from = '';
            scope.advSearchCriteria.time_from = '';
            scope.advSearchCriteria.date_end = '';
            scope.advSearchCriteria.time_end = '';
            scope.advSearchCriteria.agent = '';
            scope.advSearchCriteria.dir = '';
            scope.advSearchCriteria.caller_id = '';
            scope.advSearchCriteria.case_id = '';
            scope.advSearchCriteria.language = '';
        };

        scope.selectCallInfo = function (caseID) {
            // 调用 REST API
            caseID = caseID.toString();
            const index = caseID.indexOf('<br>');
            caseID = index !== -1 ? caseID.substring(0, index) : caseID;

            scope.case_id_disp = caseID;
            $http.get(widgetApplicationUrl + '/api/getcallinfobycaseid', { params: { caseID: caseID } })
                .then(function (response) {
                    // 成功获取数据
                    scope.callInfoResultsByCaseId = response.data;

                }, function (error) {
                    // 错误处理
                    console.error('Error fetching data:', error);
                });
        };

        scope.clearCurCalInfo = function () {
            scope.curCalDateTime = '';
            scope.curCalMedia = '';
            scope.curCalDir = '';
            scope.curCalCallerID = '';
            scope.curCalAgentID = '';
            scope.curWrapupCode = '';
            scope.curCalACDGroup = '';
            scope.curCalCaseID = '';
            scope.curCalGender = '';
            scope.curCalLang = '';
            scope.curCalName = '';
            scope.curCalNameCN = '';
            scope.curCalTelM = '';
            scope.curCalTelD = '';
            scope.curCalTelN = '';
            scope.curCalFax = '';
            scope.curCalEmail = '';
            scope.curWrapupCode = '';
        };

        scope.saveCurCalInfo = function () {
            // 调用 REST API 更新数据
            const apiUrl = widgetApplicationUrl + '/api/updatecallinfobycallid';
            const payload = {
                call_id: workRequestId,
                case_id: scope.curCalCaseID,
                title: scope.curCalGender,
                language: scope.curCalLang,
                name: scope.curCalName,
                name_cn: scope.curCalNameCN,
                tel_m: scope.curCalTelM,
                tel_d: scope.curCalTelD,
                tel_n: scope.curCalTelN,
                fax: scope.curCalFax,
                email: scope.curCalEmail,
                wrapup_code: scope.curWrapupCode.name,
                acd_group: scope.curCalACDGroup
            };

            fetch(apiUrl, {
                method: 'POST', // 请求方法
                headers: {
                    'Content-Type': 'application/json', // 指定内容类型
                },
                body: JSON.stringify(payload) // 将JavaScript对象转换为JSON字符串
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                })
                .then(data => {
                    console.log('Success:', data); // 处理成功的响应
                })
                .catch(error => {
                    console.error('Error:', error); // 处理错误
                });

            scope.curCalDateTime = '';
            scope.curCalMedia = '';
            scope.curCalCallerID = '';
            scope.curCalAgentID = '';
            scope.curCalCaseID = '';
            scope.curCalGender = '';
            scope.curCalLang = '';
            scope.curCalName = '';
            scope.curCalNameCN = '';
            scope.curCalTelM = '';
            scope.curCalTelD = '';
            scope.curCalTelN = '';
            scope.curCalFax = '';
            scope.curCalEmail = '';
            scope.curWrapupCode = '';
            scope.curCalDir = "";
            scope.curCalACDGroup = "";
        };

        scope.exportToCSV = function () {
            // 创建 CSV 内容
            let csvContent = "data:text/csv;charset=utf-8,";
            csvContent += "Date Time,Media,Dir,Agent,Caller ID,Case ID,Title,Name,中文名,Tel(M),Tel(D),Tel(N),Fax,Email,ACD,Group,Language,Call ID,Wrapup Code,Old Case ID\n"; // 添加表头

            scope.callInfoResults.forEach(function (item) {
                // let row = `${item.call_date_time},${item.media},${item.dir},${item.agent},${item.caller_id},${item.case_id},${item.title},${item.name},${item.name_cn},${item.tel_m},${item.tel_d},${item.tel_n},${item.fax},${item.email},${item.acd_group},${item.language},${item.call_id},${item.wrapup_code},${item.case_id_old}`;

                let row = [
                    item.call_date_time,
                    item.media,
                    item.dir,
                    item.agent,
                    item.caller_id,
                    item.case_id,
                    item.title,
                    item.name,
                    item.name_cn,
                    item.tel_m,
                    item.tel_d,
                    item.tel_n,
                    item.fax,
                    item.email,
                    item.acd_group,
                    item.language,
                    item.call_id,
                    item.wrapup_code,
                    item.case_id_old
                ].map(field => field ? field.trim() : '').join(',');
                csvContent += row + "\n"; // 添加每一行数据
            });

            // 创建下载链接
            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", "data.csv");
            document.body.appendChild(link); // 添加到文档中

            link.click(); // 模拟点击下载
            document.body.removeChild(link); // 下载后移除链接
        };

        scope.bindEditBtn = function () {
            let editTable = EditTable({ el: "#neo-edit-table-example" });
            console.log("Get wrapup code before init table,", scope.wrapupcodes);
            editTable.init(scope.wrapupcodes, config);
        }

        scope.curCalNewCase = function () {
            let crmDateTime = formatCRMDateTime(scope.curCalDateTime);
            var params = {
                // cmd: "redirectDL",
                // callid: workRequestId.trim() || "",
                // media: "1",
                // DateTimeCall: crmDateTime.trim() || "",
                // Title: scope.curCalGender.trim() || "",
                // EngName: scope.curCalName.trim() || "",
                // ChiName: scope.curCalNameCN.trim() || "",
                // PhoneD: scope.curCalTelD.trim() || "",
                // PhoneN: scope.curCalTelN.trim() || "",
                // Mobile: scope.curCalTelM.trim() || "",
                // Fax: scope.curCalFax.trim() || "",
                // Email: scope.curCalEmail.trim() || ""

                cmd: "redirectDL",
                callid: (workRequestId || "").trim(),
                media: "1",
                DateTimeCall: (crmDateTime || "").trim(),
                Title: (scope.curCalGender || "").trim(),
                EngName: (scope.curCalName || "").trim(),
                ChiName: (scope.curCalNameCN || "").trim(),
                PhoneD: (scope.curCalTelD || "").trim(),
                PhoneN: (scope.curCalTelN || "").trim(),
                Mobile: (scope.curCalTelM || "").trim(),
                Fax: (scope.curCalFax || "").trim(),
                Email: (scope.curCalEmail || "").trim()
            };

            var queryString = Object.keys(params)
                .map(key => key + "=" + encodeURIComponent(params[key]))
                .join("&");

            var finalUrl = CRMUrl + "?" + queryString;

            // Open new window with the URL
            $window.open(finalUrl, "_blank");

            scope.saveCurCalInfo();
        };
        scope.searchNewCase = function () {

            if (Object.keys(selectedRecordForCRM).length > 0) {
                var formattedDate = selectedRecordForCRM.call_date_time.replace(/T|Z/g, ' ');
                let crmDateTime = formatCRMDateTime(formattedDate);

                var params = {

                    cmd: "redirectDL",
                    callid: selectedRecordForCRM.call_id || "",
                    media: "1",
                    DateTimeCall: (crmDateTime || "").trim(),
                    Title: (selectedRecordForCRM.title || "").trim(),
                    EngName: (selectedRecordForCRM.name || "").trim(),
                    ChiName: (selectedRecordForCRM.name_cn || "").trim(),
                    PhoneD: (selectedRecordForCRM.tel_d || "").trim(),
                    PhoneN: (selectedRecordForCRM.tel_n || "").trim(),
                    Mobile: (selectedRecordForCRM.tel_m || "").trim(),
                    Fax: (selectedRecordForCRM.fax || "").trim(),
                    Email: (selectedRecordForCRM.email || "").trim()
                };

                var queryString = Object.keys(params)
                    .map(key => key + "=" + encodeURIComponent(params[key]))
                    .join("&");

                var finalUrl = CRMUrl + "?" + queryString;

                // Open new window with the URL
                $window.open(finalUrl, "_blank");
            }

        };

        scope.pcmsSearch = function () {
            var params = {
                cmd: "redirectQS",
                callid: scope.searchCriteria.call_id || "",
                media: "1",
                DateTimeCall: "", // Decoded format
                Title: scope.searchCriteria.title || "",
                EngName: scope.searchCriteria.name || "",
                ChiName: scope.searchCriteria.name_cn || "",
                PhoneD: scope.searchCriteria.tel_d || "",
                PhoneN: scope.searchCriteria.tel_n || "",
                Mobile: scope.searchCriteria.tel_m || "",
                Fax: scope.searchCriteria.fax || "",
                Email: scope.searchCriteria.email || ""
            };

            var queryString = Object.keys(params)
                .map(key => key + "=" + encodeURIComponent(params[key]))
                .join("&");

            var finalUrl = CRMUrl + "?" + queryString;

            // Open new window with the URL
            $window.open(finalUrl, "_blank");
        };

        scope.showDetail = function () {
            var params = {
                cmd: "redirectSC",
                caseID: scope.case_id_disp
            };

            var queryString = Object.keys(params)
                .map(key => key + "=" + encodeURIComponent(params[key]))
                .join("&");

            var finalUrl = CRMUrl + "?" + queryString;

            // Open new window with the URL
            $window.open(finalUrl, "_blank");
        };

        scope.newFollowup = function () {
            var params = {
                cmd: "redirectSC",
                caseID: scope.case_id_disp
            };

            var queryString = Object.keys(params)
                .map(key => key + "=" + encodeURIComponent(params[key]))
                .join("&");

            var finalUrl = CRMUrl + "?" + queryString;

            // Open new window with the URL
            $window.open(finalUrl, "_blank");
        };

        scope.dissociateCase = function () {

            if (scope.case_id_disp !== 'undefined' && scope.case_id_disp !== '') {
                // const payload = {
                //     caseID: scope.case_id_disp
                // };
                const apiUrl = widgetApplicationUrl + '/api/dissociatecase?caseID=' + scope.case_id_disp;
                fetch(apiUrl, {
                    method: 'POST', // 请求方法
                    headers: {
                        'Content-Type': 'application/json', // 指定内容类型
                    },
                    // body: JSON.stringify(payload) // 将JavaScript对象转换为JSON字符串
                })
                    .then(response => {
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`);
                        }
                    })
                    .then(data => {
                        console.log('Success:', data); // 处理成功的响应
                    })
                    .catch(error => {
                        console.error('Error:', error); // 处理错误
                    });
            }

            scope.search();

        };

        scope.selectedIndex = -1;
        scope.selectRow = function (index) {
            scope.selectedIndex = index; // 设置选中行的索引
        };

        scope.getSelectedRecord = function (rowIndex) {
            const actualRowIndex = rowIndex + 1;
            const rowValues = document.getElementById("neo-edit-table-example").querySelector(`tbody tr:nth-child(${actualRowIndex})`);

            // 获取各个字段的值
            if (rowValues) {
                selectedRecordForCRM.call_date_time = rowValues.querySelector("td#call_date_time").innerText;
                selectedRecordForCRM.call_id = rowValues.querySelector("td#call_id").innerText;
                selectedRecordForCRM.title = rowValues.querySelector("td#title").innerText;
                selectedRecordForCRM.name = rowValues.querySelector("td#name").innerText;
                selectedRecordForCRM.name_cn = rowValues.querySelector("td#name_cn").innerText;
                selectedRecordForCRM.tel_d = rowValues.querySelector("td#tel_d").innerText;
                selectedRecordForCRM.tel_n = rowValues.querySelector("td#tel_n").innerText;
                selectedRecordForCRM.tel_m = rowValues.querySelector("td#tel_m").innerText;
                selectedRecordForCRM.fax = rowValues.querySelector("td#fax").innerText;
                selectedRecordForCRM.email = rowValues.querySelector("td#email").innerText;
            } else {
                console.log("Selected row is not existing!");
            }
            // selectedRecordForCRM = item;
            console.log(selectedRecordForCRM);
        }
    }

    return {
        scope: {},
        replace: true,
        template: template,
        link: widgetContainer
    };
}

function formatDateTime() {
    return function (isoString) {
        if (!isoString) return '';

        const date = new Date(isoString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');

        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };
}

function formatDBDateTime() {
    return function (isoString) {
        if (!isoString) return '';

        // 创建 UTC 时间
        const date = new Date(Date.UTC(
            parseInt(isoString.substring(0, 4)), // 年
            parseInt(isoString.substring(5, 7)) - 1, // 月（注意：月份从 0 开始）
            parseInt(isoString.substring(8, 10)), // 日
            parseInt(isoString.substring(11, 13)), // 时
            parseInt(isoString.substring(14, 16)), // 分
            parseInt(isoString.substring(17, 19)) // 秒
        ));

        const year = date.getUTCFullYear();
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');
        const day = String(date.getUTCDate()).padStart(2, '0');
        const hours = String(date.getUTCHours()).padStart(2, '0');
        const minutes = String(date.getUTCMinutes()).padStart(2, '0');
        const seconds = String(date.getUTCSeconds()).padStart(2, '0');

        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };
}

function formatCRMDateTime(dateTimeStr) {
    const dateObj = new Date(dateTimeStr);

    // 获取各个部分
    const day = String(dateObj.getDate()).padStart(2, "0");
    const month = String(dateObj.getMonth() + 1).padStart(2, "0"); // 月份从 0 开始
    const year = dateObj.getFullYear();
    const hours = String(dateObj.getHours()).padStart(2, "0");
    const minutes = String(dateObj.getMinutes()).padStart(2, "0");
    const seconds = String(dateObj.getSeconds()).padStart(2, "0");

    // 格式化输出
    const formattedDate = `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
    console.log(formattedDate); // 输出: 26/02/2025 15:36:08
    return formattedDate;
}