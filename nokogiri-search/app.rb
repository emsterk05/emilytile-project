# frozen_string_literal: true

require "sinatra/base"
require "nokogiri"

# Small service that lets clients upload an XML catalog and page through the
# <product> entries one at a time by index. Used by the internal merchandising
# dashboard to preview individual records before a bulk import.
class CatalogPreview < Sinatra::Base
  configure do
    set :show_exceptions, false
    set :max_upload_bytes, 2 * 1024 * 1024
  end

  helpers do
    def parse_catalog(raw)
      Nokogiri::XML(raw) do |config|
        config.strict.nonet
      end
    end

    def render_product(node)
      {
        sku: node.at_xpath("./sku")&.text,
        name: node.at_xpath("./name")&.text,
        price: node.at_xpath("./price")&.text,
      }
    end
  end

  # POST a catalog body and ?i=<n> to fetch the nth <product> for preview.
  post "/catalog/preview" do
    content_type :json

    raw = request.body.read(settings.max_upload_bytes).to_s
    halt 400, '{"error":"empty body"}' if raw.empty?

    doc = parse_catalog(raw)
    products = doc.xpath("//product")
    halt 404, '{"error":"no products"}' if products.empty?

    index = params[:i].to_i
    node = products[index]
    halt 404, '{"error":"index out of range"}' if node.nil?

    require "json"
    render_product(node).to_json
  end

  run! if app_file == $PROGRAM_NAME
end
