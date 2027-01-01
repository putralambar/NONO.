# frozen_string_literal: true

require 'strscan'

module Portfolio
  # Keep the original source alongside decoded fields for lossless BibTeX export.
  class BibReader
    Entry = Data.define(:key, :type, :fields, :raw, :file)

    def initialize
      @macros = {}
    end

    def read(text, file)
      @input = StringScanner.new(text)
      entries = []
      until @input.eos?
        @input.skip(/(?:[^@%]|%[^\n]*)+/)
        break if @input.eos?
        start = @input.pos
        expect('@')
        type = token.downcase
        if type == 'comment' && !@input.check(/[({]/)
          @input.skip(/[^\n]*/)
          next
        end
        closer = { '{' => '}', '(' => ')' }.fetch(@input.getch) { raise 'Expected { or (' }
        if %w[comment preamble].include?(type)
          block(closer)
        elsif type == 'string'
          name = token.downcase
          expect('=')
          @macros[name] = value
          take(',')
          expect(closer)
        else
          key = token
          fields = {}
          until take(closer)
            expect(',')
            break if take(closer)
            name = token.downcase
            expect('=')
            fields[name] = value
          end
          entries << Entry.new(key, type, fields, text.byteslice(start...@input.pos), file)
        end
      end
      entries
    rescue RuntimeError => e
      line = text.byteslice(0...@input.pos).count("\n") + 1
      raise "#{file}:#{line} #{e.message}"
    end

    private

    def skip
      @input.skip(/(?:\s|%[^\n]*)+/)
    end

    def take(char)
      skip
      @input.getch if @input.peek(1) == char
    end

    def expect(char)
      take(char) || raise("Expected #{char}")
    end

    def token
      skip
      name = @input.scan(/[^\s{}(),=#"]+/) || raise('Expected a name or value')
      skip
      name
    end

    def block(closer)
      start = @input.pos
      depth = 0
      while (char = @input.getch)
        if char == '\\'
          @input.getch
        elsif char == closer && depth.zero?
          return @input.string.byteslice(start...(@input.pos - 1))
        elsif char == '{'
          depth += 1
        elsif char == '}'
          depth -= 1
        end
      end
      raise "Missing closing #{closer}"
    end

    def value
      result = +''
      loop do
        result << if take('{')
                    block('}')
                  elsif take('"')
                    block('"')
                  else
                    name = token
                    @macros.fetch(name.downcase, name)
                  end
        return result unless take('#')
      end
    end
  end
end
