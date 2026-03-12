sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/table/RowAction",
    "sap/ui/table/RowActionItem",
    "sap/ui/table/RowSettings",
    "sap/ui/model/json/JSONModel",
    'sap/ui/export/library',
    'sap/ui/export/Spreadsheet',
    "sap/m/MessageBox"
],
    function (Controller, RowAction, RowActionItem, RowSettings, JSONModel, exportLibrary, Spreadsheet, MessageBox) {
        "use strict";

        var EdmType = exportLibrary.EdmType;

        var that,
            oView;
        return Controller.extend("zui5auditorfrete.controller.Main", {
            onInit: function () {
                that = this;
                this.oRouter = sap.ui.core.UIComponent.getRouterFor(this);

                debugger;
                var oTable = this.byId("gridFrete");
                var oModel = this.getOwnerComponent().getModel(); // deve vir do manifest.json
                oView = this.getView();


                oView.setModel(oModel);


                this.setTableNavigation();
                // oTable.bindRows("/ZC_TMS_AUDITOR_FRETE_MAIN")
                // // ou criar diretamente
                // // var oModel = new sap.ui.model.odata.v2.ODataModel("/sap/opu/odata/sap/ZUI_TMS_AUDITOR_FRETE/", { useBatch: true });

                // oModel.read("/ZC_TMS_AUDITOR_FRETE_MAIN", {
                //     success: function (data) {
                //         console.log("Dados carregados com sucesso:", data);
                //     },
                //     error: function (err) {
                //         console.error("Erro ao carregar dados:", err);
                //     }
                // });

            },

            setTableNavigation: function () {

                var fnPress = this.handleActionPress.bind(this);

                this.modes = [
                    {
                        key: "Navigation",
                        text: "Navigation",
                        handler: function () {
                            var oTemplate = new RowAction({
                                items: [
                                    new RowActionItem({
                                        type: "Navigation",
                                        press: fnPress,
                                        visible: "{Available}"
                                    })
                                ]
                            });
                            return [1, oTemplate];
                        }
                    }, {
                        key: "NavigationDelete",
                        text: "Navigation & Delete",
                        handler: function () {
                            var oTemplate = new RowAction({
                                items: [
                                    new RowActionItem({
                                        type: "Navigation",
                                        press: fnPress,
                                        visible: "{Available}"
                                    }),
                                    new RowActionItem({ type: "Delete", press: fnPress })
                                ]
                            });
                            return [2, oTemplate];
                        }
                    }, {
                        key: "NavigationCustom",
                        text: "Navigation & Custom",
                        handler: function () {
                            var oTemplate = new RowAction({
                                items: [
                                    new RowActionItem({
                                        type: "Navigation",
                                        press: fnPress,
                                        visible: "{Available}"
                                    }),
                                    new RowActionItem({ icon: "sap-icon://edit", text: "Edit", press: fnPress })
                                ]
                            });
                            return [2, oTemplate];
                        }
                    }, {
                        key: "Multi",
                        text: "Multiple Actions",
                        handler: function () {
                            var oTemplate = new RowAction({
                                items: [
                                    new RowActionItem({ icon: "sap-icon://attachment", text: "Attachment", press: fnPress }),
                                    new RowActionItem({ icon: "sap-icon://search", text: "Search", press: fnPress }),
                                    new RowActionItem({ icon: "sap-icon://edit", text: "Edit", press: fnPress }),
                                    new RowActionItem({ icon: "sap-icon://line-chart", text: "Analyze", press: fnPress })
                                ]
                            });
                            return [2, oTemplate];
                        }
                    }, {
                        key: "None",
                        text: "No Actions",
                        handler: function () {
                            return [0, null];
                        }
                    }
                ];

                this.getView().setModel(new JSONModel({ items: this.modes }), "modes");
                this.switchState("Navigation");
            },

            switchState: function (sKey) {
                var oTable = this.byId("gridFrete");
                var iCount = 0;
                var oTemplate = oTable.getRowActionTemplate();
                if (oTemplate) {
                    oTemplate.destroy();
                    oTemplate = null;
                }

                for (var i = 0; i < this.modes.length; i++) {
                    if (sKey == this.modes[i].key) {
                        var aRes = this.modes[i].handler();
                        iCount = aRes[0];
                        oTemplate = aRes[1];
                        break;
                    }
                }

                oTable.setRowActionTemplate(oTemplate);
                oTable.setRowActionCount(iCount);
            },

            handleActionPress: function (oEvent) {
                var oRow = oEvent.getParameter("row");
                var oItem = oEvent.getParameter("item");
                // MessageToast.show("Item " + (oItem.getText() || oItem.getType()) + " pressed for product with id " +
                //     this.getView().getModel().getProperty("ProductId", oRow.getBindingContext()));
                this.oRouter.navTo("DetailList", {
                    sfir_key: this.getView().getModel().getProperty("sfir_key", oRow.getBindingContext())
                });
            },

            onSearch: function () {
                var aFilters = [];

                var oView = that.getView();

                // Nº Frete
                var sFrete = oView.byId("filterFOId").getValue();
                if (sFrete) {
                    aFilters.push(new sap.ui.model.Filter(
                        "fo_id",
                        sap.ui.model.FilterOperator.EQ,
                        sFrete
                    ));
                }

                // CT-e
                var sCTE = oView.byId("filterCTe").getValue();
                if (sCTE) {
                    aFilters.push(new sap.ui.model.Filter(
                        "cte",
                        sap.ui.model.FilterOperator.EQ,
                        sCTE
                    ));
                }

                // Documento de Liquidação
                var sDocLiq = oView.byId("filterSfirId").getValue();
                if (sDocLiq) {
                    aFilters.push(new sap.ui.model.Filter(
                        "sfir_id",
                        sap.ui.model.FilterOperator.EQ,
                        sDocLiq
                    ));
                }

                // Transportadora
                var sTransportadora = oView.byId("filterCarrier").getValue();

                if (sTransportadora) {
                    aFilters.push(
                        new sap.ui.model.Filter({
                            filters: [
                                new sap.ui.model.Filter(
                                    "carrier",
                                    sap.ui.model.FilterOperator.Contains,
                                    sTransportadora
                                ),
                                new sap.ui.model.Filter(
                                    "carrier_desc",
                                    sap.ui.model.FilterOperator.Contains,
                                    sTransportadora
                                )
                            ],
                            and: false // OR
                        })
                    );
                }

                // Data da Ordem de Frete (TIMESTAMP)
                var oDRS = oView.byId("filterFOCreationDate");
                var dFrom = oDRS.getDateValue();
                var dTo = oDRS.getSecondDateValue();

                if (dFrom && dTo) {
                    aFilters.push(
                        new sap.ui.model.Filter(
                            "fo_creation_date",
                            sap.ui.model.FilterOperator.BT,
                            this._adjustToStartOfDay(dFrom),
                            this._adjustToEndOfDay(dTo)
                        )
                    );
                }

                // Aplica os filtros na tabela (vai para o backend)
                var oTable = oView.byId("gridFrete");
                var oBinding = oTable.getBinding("rows");

                oBinding.filter(aFilters);
            },

            onClear: function () {
                var oView = this.getView();

                oView.byId("filterSfirId").setValue("");
                oView.byId("filterFOId").setValue("");
                oView.byId("filterCTe").setValue("");
                oView.byId("filterCarrier").setValue("");
                oView.byId("filterFOCreationDate").setDateValue(null);
                oView.byId("filterFOCreationDate").setSecondDateValue(null);

                var oTable = oView.byId("gridFrete");
                oTable.getBinding("rows").filter([]);
            },

            _adjustToStartOfDay: function (oDate) {
                var d = new Date(oDate);
                d.setHours(0, 0, 0, 0);
                return d;
            },

            _adjustToEndOfDay: function (oDate) {
                var d = new Date(oDate);
                d.setHours(23, 59, 59, 999);
                return d;
            },

            statusText: function (oValue) {
                if (oValue) {
                    switch (oValue) {
                        case "01":
                            return "Novo documento";

                        case "02":
                            return "FSD lançamento iniciado";

                        case "03":
                            return "FSD lançada com sucesso";

                        case "04":
                            return "FSD lançada com erro";

                        case "05":
                            return "MIRO faturada";

                        case "06":
                            return "MIRO com erro (recebimento CT-e/NFS-e)";

                        default:
                            return "Status desconhecido";
                    }

                }
            },

            statusState: function (oValue) {
                switch (oValue) {
                    case "01":
                        return "None";        // Inativo / Neutro

                    case "02":
                        return "Warning";     // Aviso

                    case "03":
                        return "Success";     // Sucesso

                    case "04":
                        return "Error";       // Erro

                    case "05":
                        return "Success";     // Sucesso

                    case "06":
                        return "Error";       // Erro

                    default:
                        return "None";
                }
            },

            statusIcon: function (oValue) {
                switch (oValue) {
                    case "01":
                        return "sap-icon://inactive";          // Inativo / Neutro

                    case "02":
                        return "sap-icon://alert";             // Aviso

                    case "03":
                        return "sap-icon://status-positive";   // Sucesso

                    case "04":
                        return "sap-icon://status-negative";   // Erro

                    case "05":
                        return "sap-icon://status-positive";   // Sucesso

                    case "06":
                        return "sap-icon://status-negative";   // Erro

                    default:
                        return "sap-icon://question-mark";
                }
            },

            createColumnConfig: function () {
                return [
                    {
                        label: "ID",
                        property: "sfir_id",
                        type: EdmType.String
                    },
                    {
                        label: "Ordem de Frete",
                        property: "fo_id",
                        type: EdmType.String
                    },
                    {
                        label: "ID Transportadora",
                        property: "carrier",
                        type: EdmType.String
                    },
                    {
                        label: "Desc Transportadora",
                        property: "carrier_desc",
                        type: EdmType.String
                    },
                    {
                        label: "PO Frete",
                        property: "sfir_order_id",
                        type: EdmType.String
                    },
                    {
                        label: "Folha",
                        property: "sheet_id",
                        type: EdmType.String
                    },
                    {
                        label: "ABD",
                        property: "abd_id",
                        type: EdmType.String
                    },
                    {
                        label: "MIRO",
                        property: "miro_id",
                        type: EdmType.String
                    },
                    {
                        label: "CT-e / NFS-e",
                        property: "cte",
                        type: EdmType.String
                    },
                    {
                        label: "CT-e Ano",
                        property: "cte_year",
                        type: EdmType.String
                    },
                    {
                        label: "Valor TMS",
                        property: "tms_amount",
                        type: EdmType.Number,
                        scale: 2
                    },
                    {
                        label: "Valor IVA",
                        property: "tax_iva",
                        type: EdmType.Number,
                        scale: 2
                    },
                    {
                        label: "Valor CT-e / NFS-e",
                        property: "cte_amount",
                        type: EdmType.Number,
                        scale: 2
                    },
                    {
                        label: "Status",
                        property: "status",
                        type: EdmType.String
                    }

                ];
            },

            onExportExcel: function () {
                var aCols, oRowBinding, oSettings, oSheet, oTable;

                debugger;
                if (!this._oTable) {
                    this._oTable = this.byId('gridFrete');
                }

                oTable = this._oTable;
                oRowBinding = oTable.getBinding('rows');
                aCols = that.createColumnConfig();

                oSettings = {
                    workbook: {
                        columns: aCols,
                        hierarchyLevel: 'Level'
                    },
                    dataSource: oRowBinding,
                    fileName: 'Table export sample.xlsx',
                    worker: true // We need to disable worker because we are using a MockServer as OData Service
                };

                oSheet = new Spreadsheet(oSettings);
                oSheet.build().finally(function () {
                    oSheet.destroy();
                });
            },

            onValueHelpCarrier: function () {
                if (!this._oVHDialog) {
                    this._oVHDialog = new sap.m.SelectDialog({
                        title: "Selecionar Transportador",
                        items: {
                            path: "/ZI_TMS_SH_CARRIER",
                            template: new sap.m.StandardListItem({
                                title: "{carrier}",
                                description: "{carrier_desc}"
                            })
                        },
                        confirm: function (oEvent) {
                            var oItem = oEvent.getParameter("selectedItem");
                            if (oItem) {
                                this.byId("filterCarrier").setValue(oItem.getTitle());
                            }
                        }.bind(this)
                    });

                    this.getView().addDependent(this._oVHDialog);
                }

                this._oVHDialog.open();
            },
            onGetXML: function () {
                var oTable = this.byId("gridFrete");
                var aSelectedIndices = oTable.getSelectedIndices();
                var oModel = this.getView().getModel();

                if (aSelectedIndices.length === 0) {
                    sap.m.MessageBox.warning("Selecione uma linha na tabela.");
                    return;
                }

                if (aSelectedIndices.length > 1) {
                    sap.m.MessageBox.warning("Selecione apenas uma linha.");
                    return;
                }

                var iIndex = aSelectedIndices[0];
                var oContext = oTable.getContextByIndex(iIndex);

                if (!oContext) {
                    sap.m.MessageBox.error("Erro ao ler dados da linha.");
                    return;
                }

                var sSfirKey = oContext.getProperty("sfir_key");
                var sPath = "/ZC_TMS_AUDITOR_FRETE_PRINT_CTE(sfir_key=guid'" + sSfirKey + "')";

                sap.ui.core.BusyIndicator.show(0);

                oModel.read(sPath, {
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        var sBase64XML = oData.xml;

                        if (!sBase64XML || sBase64XML.trim() === "") {
                            sap.m.MessageBox.information("Não há XML de CTe disponível para este registro.");
                            return;
                        }

                        this._handleFileDownload(sBase64XML);
                    }.bind(this),

                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();

                        // Tenta pegar o Status Code (pode vir em lugares diferentes dependendo da versão do UI5)
                        var sStatusCode = oError.statusCode || (oError.response ? oError.response.statusCode : "500");

                        // SE FOR 404 = Não encontrou o registro (Isso é um cenário de negócio válido)
                        if (sStatusCode == "404") {
                            sap.m.MessageBox.information("Não há XML de CTe disponível/aprovado para este registro.");
                            return;
                        }

                        // SE FOR OUTRO ERRO (500, etc) = Erro técnico teste
                        try {
                            var sMsg = JSON.parse(oError.responseText).error.message.value;
                            sap.m.MessageBox.error("Erro ao buscar XML: " + sMsg);
                        } catch (e) {
                            sap.m.MessageBox.error("Erro de comunicação (" + sStatusCode + ").");
                        }
                    }
                });
            },

            // Função auxiliar simples para testar o download (Opcional)
            _handleFileDownload: function (sBase64) {
                if (!sBase64) return;

                // Cria um link temporário para download
                var aElement = document.createElement("a");
                aElement.href = "data:text/xml;base64," + sBase64;
                aElement.download = "CTe_Frete.xml";
                aElement.click();
            }
        });
    });
