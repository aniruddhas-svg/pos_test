
import {
  ScanLine,
  CheckCircle
} from "lucide-react";

import POSSidebar from "./POSSidebar";
import CustomerSection from "./CustomerSection";
import ProductCatalog from "./ProductCatalog";
import OrderSection from "./OrderSection";
import BillSummary from "./BillSummary";
import CustomerPanel from "./CustomerPanel";
import PrescriptionModal from "./PrescriptionModal";
import DraftOrdersModal from "./DraftOrdersModal";
import PaymentModal from "./PaymentModal";

import "../styles/POS.css";

function POSView({
  search,
  setSearch,
  category,
  setCategory,
  productsLoading,
  productsError,
  filteredProducts,
  addProduct,
  selectedCustomer,
  setShowCustomerPanel,
  openPrescription,
  setShowDraftModal,
  activeDraftId,
  itemCount,
  cart,
  updateQuantity,
  toggleLens,
  removeProduct,
  duplicateProduct,
  subtotal,
  discount,
  gst,
  total,
  coupon,
  setCoupon,
  couponApplied,
  setCouponApplied,
  loyaltyApplied,
  setLoyaltyApplied,
  paymentMode,
  setPaymentMode,
  handlePayment,
  showCustomerPanel,
  customerTab,
  setCustomerTab,
  customerSearch,
  setCustomerSearch,
  filteredCustomers,
  selectCustomer,
  newCustomer,
  setNewCustomer,
  handleNewCustomer,
  showRxModal,
  setShowRxModal,
  rxStep,
  setRxStep,
  rxType,
  setRxType,
  rxUsage,
  setRxUsage,
  prescription,
  updatePrescription,
  savePrescription,
  showRxToast,
  showDraftModal,
  draftOrders,
  resumeDraft,
  showPaymentMessage,
  setShowPaymentMessage
}) {
  return (
    <div className="pos-layout">

      <POSSidebar />

      <main className="pos-main">

        <div className="pos-content">

          <section className="pos-left">

            <CustomerSection
              selectedCustomer={selectedCustomer}
              setShowCustomerPanel={setShowCustomerPanel}
              openPrescription={openPrescription}
              setShowDraftModal={setShowDraftModal}
            />

            <div className="pos-card catalog-section">

              <div className="catalog-toolbar">

                <div className="search-box">
                  <ScanLine size={18} />

                  <input
                    type="text"
                    placeholder="Scan barcode or search eyewear"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <button className="scan-button">
                  <ScanLine size={18} />
                  Scan
                </button>

                <div className="category-tabs">

                  {["All", "Frames", "Shades", "Contacts"].map(
                    (item) => (
                      <button
                        key={item}
                        className={
                          category === item ? "category-active" : ""
                        }
                        onClick={() => setCategory(item)}
                      >
                        {item}
                      </button>
                    )
                  )}

                </div>

              </div>

              {productsLoading ? (
                <p>Loading products...</p>
              ) : productsError ? (
                <p className="no-products">{productsError}</p>
              ) : (
                <ProductCatalog
                  filteredProducts={filteredProducts}
                  addProduct={addProduct}
                />
              )}

            </div>

            <OrderSection
              activeDraftId={activeDraftId}
              itemCount={itemCount}
              cart={cart}
              updateQuantity={updateQuantity}
              toggleLens={toggleLens}
              removeProduct={removeProduct}
              duplicateProduct={duplicateProduct}
            />

          </section>

          <BillSummary
            subtotal={subtotal}
            discount={discount}
            gst={gst}
            total={total}
            coupon={coupon}
            setCoupon={setCoupon}
            couponApplied={couponApplied}
            setCouponApplied={setCouponApplied}
            loyaltyApplied={loyaltyApplied}
            setLoyaltyApplied={setLoyaltyApplied}
            paymentMode={paymentMode}
            setPaymentMode={setPaymentMode}
            handlePayment={handlePayment}
          />

        </div>

      </main>

      <CustomerPanel
        showCustomerPanel={showCustomerPanel}
        setShowCustomerPanel={setShowCustomerPanel}
        customerTab={customerTab}
        setCustomerTab={setCustomerTab}
        customerSearch={customerSearch}
        setCustomerSearch={setCustomerSearch}
        filteredCustomers={filteredCustomers}
        selectedCustomer={selectedCustomer}
        selectCustomer={selectCustomer}
        newCustomer={newCustomer}
        setNewCustomer={setNewCustomer}
        handleNewCustomer={handleNewCustomer}
      />

      <PrescriptionModal
        showRxModal={showRxModal}
        setShowRxModal={setShowRxModal}
        selectedCustomer={selectedCustomer}
        rxStep={rxStep}
        setRxStep={setRxStep}
        rxType={rxType}
        setRxType={setRxType}
        rxUsage={rxUsage}
        setRxUsage={setRxUsage}
        prescription={prescription}
        updatePrescription={updatePrescription}
        savePrescription={savePrescription}
      />

      {showRxToast && (
        <div className="rx-toast">
          <CheckCircle size={19} />
          Prescription saved
        </div>
      )}

      <DraftOrdersModal
        showDraftModal={showDraftModal}
        setShowDraftModal={setShowDraftModal}
        draftOrders={draftOrders}
        resumeDraft={resumeDraft}
      />

      <PaymentModal
        showPaymentMessage={showPaymentMessage}
        setShowPaymentMessage={setShowPaymentMessage}
        paymentMode={paymentMode}
        total={total}
      />

    </div>
  );
}

export default POSView;
