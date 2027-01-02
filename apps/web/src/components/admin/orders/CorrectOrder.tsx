import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { type FormEvent, useState } from "react";
import { formatPhone } from "../../../lib/account";
import {
  type AdminOrder,
  adminOrdersQuery,
  correctOrder,
  findBalance,
  type OrderItem,
  orderTotals,
} from "../../../lib/adminOrders";
import { adminPrintAreasQuery } from "../../../lib/adminPrintAreas";
import { allSizes } from "../../../lib/adminShirts";
import { adminShopQuery } from "../../../lib/adminShop";
import { useFormatPrice } from "../../../lib/formatPrice";
import { useErrorText, useT } from "../../../lib/language";
import { useFormatOrderNumber } from "../../../lib/orders";
import { useShirtName } from "../../../lib/shirtText";
import { findDeliveryPrice } from "../../../lib/shop";
import { buttonStyles } from "../../buttonStyles";
import { ChoiceButtons } from "../../create/ChoiceButtons";
import { Dialog } from "../../Dialog";
import { ErrorText } from "../../ErrorText";
import { QuantityField } from "../../order/QuantityField";
import { PhoneField } from "../../PhoneField";
import { Spinner } from "../../Spinner";
import { TextField } from "../../TextField";
import { OrderPlace } from "./OrderPlace";

type CorrectOrderProps = {
  order: AdminOrder;
  // "Undo" for an older change would no longer fit the corrected order.
  onSaved: () => void;
};

// For what the customer wants to change when the owner calls them
export function CorrectOrder({ order, onSaved }: CorrectOrderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const t = useT();

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`${buttonStyles.outline} min-h-11 gap-2 px-3.5 text-[15px]`}
      >
        <Pencil aria-hidden="true" className="size-4" />
        {t("Change the order")}
      </button>
      {isOpen && (
        <CorrectOrderDialog
          order={order}
          onSaved={onSaved}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}

type CorrectOrderDialogProps = CorrectOrderProps & { onClose: () => void };

function CorrectOrderDialog({
  order,
  onSaved,
  onClose,
}: CorrectOrderDialogProps) {
  const formatOrderNumber = useFormatOrderNumber();
  const formatPrice = useFormatPrice();
  const errorText = useErrorText();
  const t = useT();
  const queryClient = useQueryClient();
  const { data: shop } = useQuery(adminShopQuery);
  const [items, setItems] = useState(order.items);
  const [phone, setPhone] = useState(formatPhone(order.phone));
  const [name, setName] = useState(order.customerName);
  const [place, setPlace] = useState({
    subCity: order.subCity,
    landmark: order.landmark,
    latitude: order.latitude,
    longitude: order.longitude,
  });

  const changed = { ...order, items };
  const { leftEtb, tooMuchEtb } = findBalance(changed);
  const isMoved = place.subCity !== order.subCity;
  const newDeliveryEtb = findDeliveryPrice(shop, place.subCity);

  const save = useMutation({
    mutationFn: () =>
      correctOrder(order.id, {
        phone,
        customerName: name,
        ...place,
        items: items.map(({ id, size, quantity }) => ({ id, size, quantity })),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries(adminOrdersQuery);
      onSaved();
      onClose();
    },
  });

  const changeItem = (id: string, change: Partial<OrderItem>) =>
    setItems(
      items.map((item) => (item.id === id ? { ...item, ...change } : item)),
    );

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <Dialog
      title={t("Change {order}", {
        order: formatOrderNumber(order.orderNumber),
      })}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {items.map((item) => (
          <ItemFields
            key={item.id}
            item={item}
            onChange={(change) => changeItem(item.id, change)}
          />
        ))}

        <div className="space-y-4 border-t border-line pt-4">
          <PhoneField
            label={t("Phone number")}
            autoComplete="off"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          <TextField
            label={t("Name")}
            autoComplete="off"
            maxLength={100}
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <OrderPlace place={place} onChange={setPlace} />
          <p className="text-sm text-muted">
            {t("This changes only this order, not the customer's account.")}
          </p>
        </div>

        <dl className="space-y-1 border-t border-line pt-4">
          <div className="flex justify-between gap-4 font-bold">
            <dt>{t("Price of the shirts")}</dt>
            <dd>{formatPrice(orderTotals(changed).priceEtb)}</dd>
          </div>
          {order.paidEtb > 0 && (
            <>
              <div className="flex justify-between gap-4">
                <dt>{t("Already paid")}</dt>
                <dd>{formatPrice(order.paidEtb)}</dd>
              </div>
              {(leftEtb > 0 || tooMuchEtb > 0) && (
                <div className="flex justify-between gap-4 font-bold text-error">
                  <dt>{tooMuchEtb > 0 ? t("Too much") : t("Still missing")}</dt>
                  <dd>{formatPrice(tooMuchEtb || leftEtb)}</dd>
                </div>
              )}
            </>
          )}
          {isMoved && (
            <div className="flex justify-between gap-4">
              <dt>{t("New delivery price")}</dt>
              <dd>
                {newDeliveryEtb === null
                  ? t("no price yet")
                  : newDeliveryEtb === 0
                    ? t("free")
                    : formatPrice(newDeliveryEtb)}
              </dd>
            </div>
          )}
        </dl>

        {save.isError && <ErrorText>{errorText(save.error)}</ErrorText>}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className={`${buttonStyles.outline} min-h-12 flex-1 px-4`}
          >
            {t("Go back")}
          </button>
          <button
            type="submit"
            disabled={save.isPending}
            className={`${buttonStyles.gold} min-h-12 flex-1 px-4`}
          >
            {save.isPending && <Spinner />}
            {t("Save")}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

type ItemFieldsProps = {
  item: OrderItem;
  onChange: (change: Partial<OrderItem>) => void;
};

function ItemFields({ item, onChange }: ItemFieldsProps) {
  const shirtName = useShirtName();
  const t = useT();
  const { data: areas } = useQuery(adminPrintAreasQuery);
  const [firstSize] = useState(item.size);
  // A customer's own design needs a print size. Shirts from the shop don't.
  const canPrintOn = (size: string) =>
    size === firstSize ||
    !areas ||
    item.prints.every(({ side }) =>
      areas.some((area) => area.side === side && area.shirtSize === size),
    );

  return (
    <div className="space-y-3">
      <p>
        <b>
          {shirtName({ name: item.shirtName, nameAm: item.shirtNameAm ?? "" })}
        </b>
        {t(",")} {t(item.color)}
      </p>
      <ChoiceButtons
        label={t("Shirt size")}
        options={allSizes}
        offOptions={allSizes.filter((size) => !canPrintOn(size))}
        chosen={item.size}
        onChoose={(size) => onChange({ size })}
      />
      <QuantityField
        quantity={item.quantity}
        onChange={(quantity) => onChange({ quantity })}
      />
    </div>
  );
}
