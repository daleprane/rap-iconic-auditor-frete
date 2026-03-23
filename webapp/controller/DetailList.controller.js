sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/util/File"

],
    function (Controller, File) {
        "use strict";

        var that,
            oModel;
        return Controller.extend("zui5auditorfrete.controller.DetailList", {
            onInit: function () {
                that = this;
                oModel = this.getOwnerComponent().getModel(); // deve vir do manifest.json
                var oView = this.getView();

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("DetailList").attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {
                var sfirKey = oEvent.getParameter("arguments").sfir_key;



                // Bind detail page to the selected entity
                // this.getView().bindElement({
                //     path: "/ZC_TMS_AUDITOR_FRETE_MAIN(guid'" + sfirKey + "')" teste 
                // });
                this.getView().bindElement({
                    path: "/ZC_TMS_AUDITOR_FRETE_MAIN(sfir_key=guid'" + sfirKey + "')",
                    parameters: {
                        $expand: "to_ChargeList, to_IVA"
                    },
                    events: {
                        dataReceived: function () {
                            console.log("Header + DetailList + ChargeList carregados");
                        }
                    }
                });

            },

            onOpenChargeDialog: function (oEvent) {
                var oView = this.getView();

                if (!this._oChargeDialog) {
                    this._oChargeDialog = sap.ui.xmlfragment(
                        oView.getId(),
                        "zui5auditorfrete.fragments.ChargeList",
                        this
                    );
                    oView.addDependent(this._oChargeDialog);
                }

                this._oChargeDialog.open();
            },
            onCloseChargeDialog: function () {
                this._oChargeDialog.close();
            },

            onOpenIVADialog: function (oEvent) {
                var oView = this.getView();

                if (!this._oIVADialog) {
                    this._oIVADialog = sap.ui.xmlfragment(
                        oView.getId(),
                        "zui5auditorfrete.fragments.IVA",
                        this
                    );
                    oView.addDependent(this._oIVADialog);
                }

                this._oIVADialog.open();
            },
            onCloseIVADialog: function () {
                this._oIVADialog.close();
            },

            onDownloadCTE: function () {
                debugger;
                var base64String =
                    "PD94bWwgdmVyc2lvbj0xLjANCjxkb2N1bWVudD4NCiAgPGFkZD5IZWxsbywgd29ybGQhPC9hZGQ+DQo8L2RvY3VtZW50Pg=="; // Sua string BASE64
                var byteCharacters = atob(base64String);
                var byteNumbers = new Array(byteCharacters.length);
                for (var i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                var byteArray = new Uint8Array(byteNumbers);
                var blob = new Blob([byteArray], { type: "application/xml" });
                debugger;

                File.save(blob, "arquivo.xml", "xml", "UTF-8", "application/xml");

                var url = URL.createObjectURL(blob);
                window.open(url, "_blank");;
            },

            onGetXml: function () {
                var oTable = this.byId("gridFrete");

                var aSelectedItems = oTable.getSelectedItems();

                if (!aSelectedItems.length) {
                    sap.m.MessageToast.show("Selecione ao menos uma linha");
                    return;
                }

                // Extrai as sfir_key das linhas selecionadas
                var aSfirKeys = aSelectedItems.map(function (oItem) {
                    return oItem.getBindingContext().getProperty("sfir_key");
                });

                this._chamarServicoImpressao(aSfirKeys);
            },

            _chamarServicoImpressao: function (aSfirKeys) {
                var oModel = this.getView().getModel(); // ODataModel
                var that = this;

                var oPayload = {
                    Keys: aSfirKeys
                };

                oModel.callFunction("/PrintXmlBatch", {
                    method: "POST",
                    urlParameters: {},       // se precisar
                    payload: oPayload,       // payload com as keys
                    success: function (oResponse) {
                        that._processarRetornoImpressao(oResponse);
                    },
                    error: function (oError) {
                        sap.m.MessageBox.error("Erro ao gerar impressão");
                        console.error(oError);
                    }
                });
            }            

        });
    });